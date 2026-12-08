import type { Config, Context } from '@netlify/functions'
import { getDatabase } from '@netlify/database'
import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'

let dbInstance: ReturnType<typeof getDatabase> | null = null
const getDb = () => {
  if (!dbInstance) dbInstance = getDatabase()
  return dbInstance
}

interface UserRow {
  id: number
  username: string
  full_name: string
  email: string
  password: string
  is_verified: boolean
  otp: string | null
  otp_expires: string | Date | null
  created_at: string | Date
}

interface JwtPayload {
  id: number
  email: string
  username: string
}

const generateOtp = (): string => Math.floor(100000 + Math.random() * 900000).toString()

const sendOtpEmail = async (toEmail: string, otp: string, subject = 'MovieRanger OTP') => {
  const serviceId = Netlify.env.get('EMAILJS_SERVICE_ID')
  const templateId = Netlify.env.get('EMAILJS_TEMPLATE_ID')
  const publicKey = Netlify.env.get('EMAILJS_PUBLIC_KEY')
  const privateKey = Netlify.env.get('EMAILJS_PRIVATE_KEY')

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    throw new Error('EmailJS credentials are not configured on the server')
  }

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${privateKey}`,
    },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        to_email: toEmail,
        otp,
        subject,
        message: `Your OTP is: ${otp}. It will expire in 5 minutes.`,
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`EmailJS error: ${response.status} - ${errorText}`)
  }
}

const getJwtSecret = (): string => {
  const secret = Netlify.env.get('JWT_SECRET')
  if (!secret) throw new Error('JWT_SECRET is not configured')
  return secret
}

const authenticateRequest = (req: Request): JwtPayload | null => {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as JwtPayload
  } catch {
    return null
  }
}

const parseJson = async <T extends Record<string, unknown>>(req: Request): Promise<T> => {
  try {
    return (await req.json()) as T
  } catch {
    return {} as T
  }
}

const handleRegister = async (req: Request): Promise<Response> => {
  const { username = '', fullName = '', email = '', password = '' } = await parseJson<{
    username?: string
    fullName?: string
    email?: string
    password?: string
  }>(req)

  if (!username.trim() || !fullName.trim() || !email.trim() || !password) {
    return Response.json({ error: 'All fields are required' }, { status: 400 })
  }
  if (username.trim().length < 3) {
    return Response.json({ error: 'Username must be at least 3 characters' }, { status: 400 })
  }
  if (password.length < 6) {
    return Response.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const cleanUsername = username.trim()

  const existing = await getDb().sql<Pick<UserRow, 'id' | 'is_verified'>>`
    SELECT id, is_verified FROM users
    WHERE LOWER(email) = ${normalizedEmail} OR LOWER(username) = LOWER(${cleanUsername})
  `

  if (existing.some((u) => u.is_verified)) {
    return Response.json({ error: 'Username or email already exists' }, { status: 400 })
  }

  if (existing.length > 0) {
    await getDb().sql`
      DELETE FROM users
      WHERE (LOWER(email) = ${normalizedEmail} OR LOWER(username) = LOWER(${cleanUsername}))
        AND is_verified = false
    `
  }

  const salt = await bcryptjs.genSalt(10)
  const hashedPassword = await bcryptjs.hash(password, salt)
  const otp = generateOtp()
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  await getDb().sql`
    INSERT INTO users (username, full_name, email, password, is_verified, otp, otp_expires)
    VALUES (${cleanUsername}, ${fullName.trim()}, ${normalizedEmail}, ${hashedPassword}, false, ${otp}, ${otpExpires})
  `

  await sendOtpEmail(normalizedEmail, otp, 'MovieRanger Email Verification')
  return Response.json({ success: true, message: 'OTP sent to your email' })
}

const handleVerifyEmail = async (req: Request): Promise<Response> => {
  const { email = '', otp = '' } = await parseJson<{ email?: string; otp?: string }>(req)
  if (!email.trim() || !otp.trim()) {
    return Response.json({ error: 'Email and OTP are required' }, { status: 400 })
  }

  const rows = await getDb().sql<UserRow>`
    SELECT * FROM users WHERE LOWER(email) = ${email.trim().toLowerCase()} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const user = rows[0]
  if (user.otp !== otp.trim()) {
    return Response.json({ error: 'Invalid OTP' }, { status: 400 })
  }
  if (!user.otp_expires || new Date(user.otp_expires) < new Date()) {
    return Response.json({ error: 'OTP has expired' }, { status: 400 })
  }

  await getDb().sql`
    UPDATE users SET is_verified = true, otp = NULL, otp_expires = NULL WHERE id = ${user.id}
  `
  return Response.json({ success: true, message: 'Email verified successfully' })
}

const handleSendOtp = async (req: Request, subject: string, notFoundMsg: string, successMsg: string): Promise<Response> => {
  const { email = '' } = await parseJson<{ email?: string }>(req)
  if (!email.trim()) {
    return Response.json({ error: 'Email is required' }, { status: 400 })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const rows = await getDb().sql<Pick<UserRow, 'id'>>`
    SELECT id FROM users WHERE LOWER(email) = ${normalizedEmail} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: notFoundMsg }, { status: 404 })
  }

  const otp = generateOtp()
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  await getDb().sql`
    UPDATE users SET otp = ${otp}, otp_expires = ${otpExpires} WHERE id = ${rows[0].id}
  `

  await sendOtpEmail(normalizedEmail, otp, subject)
  return Response.json({ success: true, message: successMsg })
}

const handleLogin = async (req: Request): Promise<Response> => {
  const { email = '', username = '', password = '' } = await parseJson<{
    email?: string
    username?: string
    password?: string
  }>(req)
  const identifier = (email || username).trim()

  if (!identifier || !password) {
    return Response.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const rows = await getDb().sql<UserRow>`
    SELECT * FROM users
    WHERE LOWER(email) = LOWER(${identifier}) OR LOWER(username) = LOWER(${identifier})
    LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const user = rows[0]
  if (!user.is_verified) {
    return Response.json({ error: 'Please verify your email first' }, { status: 400 })
  }

  const isMatch = await bcryptjs.compare(password, user.password)
  if (!isMatch) {
    return Response.json({ error: 'Invalid password' }, { status: 400 })
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    getJwtSecret(),
    { expiresIn: '7d' }
  )

  return Response.json({
    success: true,
    token,
    user: {
      _id: user.id,
      username: user.username,
      fullName: user.full_name,
      email: user.email,
    },
  })
}

const handleResetPassword = async (req: Request): Promise<Response> => {
  const { email = '', otp = '', newPassword = '' } = await parseJson<{
    email?: string
    otp?: string
    newPassword?: string
  }>(req)

  if (!email.trim() || !otp.trim() || !newPassword) {
    return Response.json({ error: 'Email, OTP and new password are required' }, { status: 400 })
  }
  if (newPassword.length < 6) {
    return Response.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
  }

  const rows = await getDb().sql<UserRow>`
    SELECT * FROM users WHERE LOWER(email) = ${email.trim().toLowerCase()} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const user = rows[0]
  if (user.otp !== otp.trim()) {
    return Response.json({ error: 'Invalid OTP' }, { status: 400 })
  }
  if (!user.otp_expires || new Date(user.otp_expires) < new Date()) {
    return Response.json({ error: 'OTP has expired' }, { status: 400 })
  }

  const salt = await bcryptjs.genSalt(10)
  const hashedPassword = await bcryptjs.hash(newPassword, salt)

  await getDb().sql`
    UPDATE users SET password = ${hashedPassword}, otp = NULL, otp_expires = NULL WHERE id = ${user.id}
  `
  return Response.json({ success: true, message: 'Password updated successfully' })
}

const handleGetProfile = async (req: Request): Promise<Response> => {
  const decoded = authenticateRequest(req)
  if (!decoded) {
    return Response.json({ error: 'Invalid or expired token' }, { status: 401 })
  }

  const rows = await getDb().sql<Omit<UserRow, 'password' | 'otp' | 'otp_expires'>>`
    SELECT id, username, full_name, email, is_verified, created_at
    FROM users WHERE id = ${decoded.id} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const u = rows[0]
  return Response.json({
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    email: u.email,
    isVerified: u.is_verified,
    createdAt: u.created_at,
  })
}

const handleChangePassword = async (req: Request): Promise<Response> => {
  const decoded = authenticateRequest(req)
  if (!decoded) {
    return Response.json({ error: 'Invalid or expired token' }, { status: 401 })
  }

  const { currentPassword = '', newPassword = '' } = await parseJson<{
    currentPassword?: string
    newPassword?: string
  }>(req)

  if (!currentPassword || !newPassword) {
    return Response.json({ error: 'Both current and new password are required' }, { status: 400 })
  }
  if (newPassword.length < 6) {
    return Response.json({ error: 'New password must be at least 6 characters' }, { status: 400 })
  }

  const rows = await getDb().sql<UserRow>`
    SELECT * FROM users WHERE id = ${decoded.id} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const isMatch = await bcryptjs.compare(currentPassword, rows[0].password)
  if (!isMatch) {
    return Response.json({ error: 'Current password is incorrect' }, { status: 400 })
  }

  const salt = await bcryptjs.genSalt(10)
  const hashedPassword = await bcryptjs.hash(newPassword, salt)

  await getDb().sql`UPDATE users SET password = ${hashedPassword} WHERE id = ${decoded.id}`
  return Response.json({ success: true, message: 'Password changed successfully' })
}

const handleGetUserByEmail = async (email: string): Promise<Response> => {
  const rows = await getDb().sql<Omit<UserRow, 'password' | 'otp' | 'otp_expires'>>`
    SELECT id, username, full_name, email, is_verified, created_at
    FROM users WHERE LOWER(email) = ${decodeURIComponent(email).trim().toLowerCase()} LIMIT 1
  `
  if (rows.length === 0) {
    return Response.json({ error: 'User not found' }, { status: 404 })
  }

  const u = rows[0]
  return Response.json({
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    email: u.email,
    isVerified: u.is_verified,
    createdAt: u.created_at,
  })
}

export default async (req: Request, context: Context) => {
  const pathname = new URL(req.url).pathname

  try {
    if (req.method === 'POST') {
      if (pathname === '/api/register') return await handleRegister(req)
      if (pathname === '/api/verify-email') return await handleVerifyEmail(req)
      if (pathname === '/api/send-otp') {
        return await handleSendOtp(req, 'MovieRanger Email Verification', 'User not found', 'OTP sent successfully')
      }
      if (pathname === '/api/login' || pathname === '/api/signin') return await handleLogin(req)
      if (pathname === '/api/forgot-password') {
        return await handleSendOtp(req, 'MovieRanger Password Reset', 'No account found with this email', 'Password reset OTP sent')
      }
      if (pathname === '/api/reset-password') return await handleResetPassword(req)
      if (pathname === '/api/change-password') return await handleChangePassword(req)
    }

    if (req.method === 'GET') {
      if (pathname === '/api/profile') return await handleGetProfile(req)
      if (pathname.startsWith('/api/user/') && context.params.email) {
        return await handleGetUserByEmail(context.params.email)
      }
    }

    return Response.json({ error: 'Not found' }, { status: 404 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error(`Auth API error (${pathname}):`, err)
    return Response.json({ error: message }, { status: 500 })
  }
}

export const config: Config = {
  path: [
    '/api/register',
    '/api/verify-email',
    '/api/send-otp',
    '/api/login',
    '/api/signin',
    '/api/forgot-password',
    '/api/reset-password',
    '/api/profile',
    '/api/change-password',
    '/api/user/:email',
  ],
}
