/**
 * authService.js
 * Centralized API service for all authentication operations.
 * All functions return parsed JSON or throw an Error with the server's message.
 */

const BASE = '/api'

/**
 * Helper: POST request with JSON body.
 * Throws Error with server error message on non-ok responses.
 */
const post = async (path, body) => {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

// ─── Registration flow ────────────────────────────────────────────────────────

/**
 * Register a new user. Server creates unverified user + sends OTP email.
 * @param {{ username, fullName, email, password }} userData
 */
export const registerUser = (userData) => post('/register', userData)

/**
 * Verify registration OTP → sets isVerified = true on the server.
 */
export const verifyEmail = (email, otp) => post('/verify-email', { email, otp })

/**
 * Resend OTP for an existing (unverified) user.
 */
export const resendOtp = (email) => post('/send-otp', { email })

// ─── Login ────────────────────────────────────────────────────────────────────

/**
 * Login with email + password → returns { token, user }.
 */
export const loginUser = (email, password) => post('/login', { email, password })

// ─── Forgot / Reset Password ─────────────────────────────────────────────────

/**
 * Request a password-reset OTP for the given email.
 */
export const forgotPassword = (email) => post('/forgot-password', { email })

/**
 * Reset password using the OTP received via email.
 */
export const resetPassword = (email, otp, newPassword) =>
  post('/reset-password', { email, otp, newPassword })
