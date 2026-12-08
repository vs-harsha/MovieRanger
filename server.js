import dotenv from 'dotenv'

// Load environment variables FIRST
dotenv.config()

import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import bcryptjs from 'bcryptjs'
import pool, { initializeDatabase } from './config/database.js'

// Initialize MySQL database
initializeDatabase().catch(err => console.error('Database init failed:', err))

// Connect to MongoDB (optional — used if available)
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/movieRanger')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err))

const __dirname = dirname(fileURLToPath(import.meta.url))
const MOVIES_PATH = resolve(__dirname, 'src/data/movies.json')

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

// ─── EmailJS Configuration ───────────────────────────────────────────────────

const EMAILJS_SERVICE_ID = process.env.EMAILJS_SERVICE_ID
const EMAILJS_TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID
const EMAILJS_PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY
const EMAILJS_PRIVATE_KEY = process.env.EMAILJS_PRIVATE_KEY

console.log('EmailJS configured with service:', EMAILJS_SERVICE_ID)

// Generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString()

// Helper — send an OTP email via EmailJS REST API
const sendOtpEmail = async (toEmail, otp, subject = 'MovieRanger OTP') => {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY || !EMAILJS_PRIVATE_KEY) {
    throw new Error('EmailJS credentials are not configured. Please set EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY in .env')
  }

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${EMAILJS_PRIVATE_KEY}`
    },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        to_email: toEmail,
        otp: otp,
        subject: subject,
        message: `Your OTP is: ${otp}. It will expire in 5 minutes.`
      }
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ EmailJS API Error:', errorText)
    throw new Error(`EmailJS error: ${response.status} - ${errorText}`)
  }

  console.log(`✅ OTP email sent to ${toEmail} via EmailJS`)
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH ROUTES (MySQL)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Register ─────────────────────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  try {
    const { username, fullName, email, password } = req.body

    if (!username || !fullName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' })
    }
    if (username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' })
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    }

    const conn = await pool.getConnection()

    // Check if verified user already exists
    const [existing] = await conn.query(
      'SELECT id, isVerified FROM users WHERE email = ? OR username = ?',
      [email, username]
    )

    if (existing.length > 0) {
      const user = existing[0]
      if (user.isVerified) {
        conn.release()
        return res.status(400).json({ error: 'Username or email already exists' })
      }
      // Delete unverified user so they can re-register
      await conn.query('DELETE FROM users WHERE id = ?', [user.id])
    }

    // Hash password
    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash(password, salt)

    // Generate OTP
    const otp = generateOtp()
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

    // Insert user
    await conn.query(
      'INSERT INTO users (username, fullName, email, password, isVerified, otp, otpExpires) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, fullName, email, hashedPassword, false, otp, otpExpires]
    )

    conn.release()

    // Send OTP email
    await sendOtpEmail(email, otp, 'MovieRanger Email Verification')
    console.log(`✅ Registration OTP for ${email}: ${otp}`)

    res.json({ success: true, message: 'OTP sent to your email' })
  } catch (err) {
    console.error('Registration error:', err)
    res.status(500).json({ error: 'Registration failed: ' + err.message })
  }
})

// ─── Verify Email ─────────────────────────────────────────────────────────────
app.post('/api/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' })
    }

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email])

    if (rows.length === 0) {
      conn.release()
      return res.status(404).json({ error: 'User not found' })
    }

    const user = rows[0]

    if (user.otp !== otp) {
      conn.release()
      return res.status(400).json({ error: 'Invalid OTP' })
    }

    if (new Date(user.otpExpires) < new Date()) {
      conn.release()
      return res.status(400).json({ error: 'OTP has expired' })
    }

    await conn.query(
      'UPDATE users SET isVerified = TRUE, otp = NULL, otpExpires = NULL WHERE id = ?',
      [user.id]
    )
    conn.release()

    console.log(`✅ Email verified for: ${email}`)
    res.json({ success: true, message: 'Email verified successfully' })
  } catch (err) {
    console.error('Verify email error:', err)
    res.status(500).json({ error: 'Verification failed' })
  }
})

// ─── Resend OTP ──────────────────────────────────────────────────────────────
app.post('/api/send-otp', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ error: 'Email is required' })

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT id FROM users WHERE email = ?', [email])

    if (rows.length === 0) {
      conn.release()
      return res.status(404).json({ error: 'User not found' })
    }

    const otp = generateOtp()
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

    await conn.query(
      'UPDATE users SET otp = ?, otpExpires = ? WHERE email = ?',
      [otp, otpExpires, email]
    )
    conn.release()

    await sendOtpEmail(email, otp, 'MovieRanger Email Verification')
    console.log(`✅ Resend OTP for ${email}: ${otp}`)

    res.json({ success: true, message: 'OTP sent successfully' })
  } catch (err) {
    console.error('Resend OTP error:', err)
    res.status(500).json({ error: `Failed to send OTP: ${err.message}` })
  }
})

// ─── Login ────────────────────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email])
    conn.release()

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    const user = rows[0]

    if (!user.isVerified) {
      return res.status(400).json({ error: 'Please verify your email first' })
    }

    const isMatch = await bcryptjs.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password' })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    console.log(`✅ Login successful for: ${email}`)
    res.json({
      success: true,
      token,
      user: {
        _id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Login failed' })
  }
})

// ─── Sign In (alias for login) ───────────────────────────────────────────────
app.post('/api/signin', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email])
    conn.release()

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    const user = rows[0]

    if (!user.isVerified) {
      return res.status(400).json({ error: 'Please verify your email first' })
    }

    const isMatch = await bcryptjs.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password' })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      success: true,
      token,
      user: {
        _id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email
      }
    })
  } catch (err) {
    console.error('Sign in error:', err)
    res.status(500).json({ error: 'Sign in failed' })
  }
})

// ─── Forgot Password ─────────────────────────────────────────────────────────
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ error: 'Email is required' })

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT id FROM users WHERE email = ?', [email])

    if (rows.length === 0) {
      conn.release()
      return res.status(404).json({ error: 'No account found with this email' })
    }

    const otp = generateOtp()
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

    await conn.query(
      'UPDATE users SET otp = ?, otpExpires = ? WHERE email = ?',
      [otp, otpExpires, email]
    )
    conn.release()

    await sendOtpEmail(email, otp, 'MovieRanger Password Reset')
    console.log(`🔑 Password Reset OTP for ${email}: ${otp}`)

    res.json({ success: true, message: 'Password reset OTP sent' })
  } catch (err) {
    console.error('Forgot password error:', err)
    res.status(500).json({ error: `Failed to send reset OTP: ${err.message}` })
  }
})

// ─── Reset Password ──────────────────────────────────────────────────────────
app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP and new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    }

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email])

    if (rows.length === 0) {
      conn.release()
      return res.status(404).json({ error: 'User not found' })
    }

    const user = rows[0]

    if (user.otp !== otp) {
      conn.release()
      return res.status(400).json({ error: 'Invalid OTP' })
    }

    if (new Date(user.otpExpires) < new Date()) {
      conn.release()
      return res.status(400).json({ error: 'OTP has expired' })
    }

    // Hash new password
    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash(newPassword, salt)

    await conn.query(
      'UPDATE users SET password = ?, otp = NULL, otpExpires = NULL WHERE id = ?',
      [hashedPassword, user.id]
    )
    conn.release()

    console.log(`✅ Password reset successful for: ${email}`)
    res.json({ success: true, message: 'Password updated successfully' })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ error: 'Failed to reset password' })
  }
})

// ─── Get User by Email ───────────────────────────────────────────────────────
app.get('/api/user/:email', async (req, res) => {
  try {
    const conn = await pool.getConnection()
    const [rows] = await conn.query(
      'SELECT id, username, fullName, email, isVerified, createdAt FROM users WHERE email = ?',
      [req.params.email]
    )
    conn.release()

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

// ─── JWT Auth Middleware ──────────────────────────────────────────────────────
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token provided' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    req.userEmail = decoded.email
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

// ─── Get Current User Profile ────────────────────────────────────────────────
app.get('/api/profile', authenticate, async (req, res) => {
  try {
    const conn = await pool.getConnection()
    const [rows] = await conn.query(
      'SELECT id, username, fullName, email, isVerified, createdAt FROM users WHERE id = ?',
      [req.userId]
    )
    conn.release()
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' })
    res.json(rows[0])
  } catch (err) {
    console.error('Profile fetch error:', err)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
})

// ─── Change Password (JWT-protected) ─────────────────────────────────────────
app.post('/api/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current and new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' })
    }

    const conn = await pool.getConnection()
    const [rows] = await conn.query('SELECT * FROM users WHERE id = ?', [req.userId])

    if (rows.length === 0) {
      conn.release()
      return res.status(404).json({ error: 'User not found' })
    }

    const user = rows[0]
    const isMatch = await bcryptjs.compare(currentPassword, user.password)
    if (!isMatch) {
      conn.release()
      return res.status(400).json({ error: 'Current password is incorrect' })
    }

    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash(newPassword, salt)

    await conn.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.userId])
    conn.release()

    console.log(`✅ Password changed for user ID: ${req.userId}`)
    res.json({ success: true, message: 'Password changed successfully' })
  } catch (err) {
    console.error('Change password error:', err)
    res.status(500).json({ error: 'Failed to change password' })
  }
})

// ═══════════════════════════════════════════════════════════════════════════════
// MOVIE ROUTES (unchanged)
// ═══════════════════════════════════════════════════════════════════════════════

// Read movies from JSON file
const readMovies = () => {
  const raw = readFileSync(MOVIES_PATH, 'utf-8')
  return JSON.parse(raw)
}

// Write movies to JSON file
const writeMovies = (movies) => {
  writeFileSync(MOVIES_PATH, JSON.stringify(movies, null, 2) + '\n', 'utf-8')
}

// GET all movies
app.get('/api/movies', (req, res) => {
  try {
    res.json(readMovies())
  } catch (err) {
    res.status(500).json({ error: 'Failed to read movies' })
  }
})

// POST add new movie
app.post('/api/movies', (req, res) => {
  try {
    const movies = readMovies()
    const maxId = movies.reduce((max, m) => Math.max(max, m.id), 0)
    const newMovie = { ...req.body, id: maxId + 1 }
    movies.push(newMovie)
    writeMovies(movies)
    res.json(newMovie)
  } catch (err) {
    res.status(500).json({ error: 'Failed to add movie' })
  }
})

// PUT update movie
app.put('/api/movies/:id', (req, res) => {
  try {
    const movies = readMovies()
    const id = parseInt(req.params.id)
    const idx = movies.findIndex(m => m.id === id)
    if (idx === -1) return res.status(404).json({ error: 'Movie not found' })
    movies[idx] = { ...movies[idx], ...req.body, id }
    writeMovies(movies)
    res.json(movies[idx])
  } catch (err) {
    res.status(500).json({ error: 'Failed to update movie' })
  }
})

// DELETE movie
app.delete('/api/movies/:id', (req, res) => {
  try {
    const movies = readMovies()
    const id = parseInt(req.params.id)
    const filtered = movies.filter(m => m.id !== id)
    if (filtered.length === movies.length) return res.status(404).json({ error: 'Movie not found' })
    writeMovies(filtered)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete movie' })
  }
})

const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})

server.on('error', (err) => {
  console.error('Server error:', err)
  process.exit(1)
})

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err)
  process.exit(1)
})
