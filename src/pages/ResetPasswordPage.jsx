import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, AlertCircle, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react'
import { resetPassword, forgotPassword } from '../services/authService'
import Navbar from '../components/Navbar'
import AuthBackground from '../components/auth/AuthBackground'
import PasswordStrength from '../components/auth/PasswordStrength'

/* ── ResetPasswordPage — 2-step: OTP → New Password ────────────── */
const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const email = sessionStorage.getItem('resetEmail') || ''

  // ── Auth state (unchanged) ──────────────────────────────────────
  const [step,            setStep]            = useState(1)
  const [otp,             setOtp]             = useState('')
  const [newPassword,     setNewPassword]     = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error,           setError]           = useState('')
  const [successMessage,  setSuccessMessage]  = useState('')
  const [isLoading,       setIsLoading]       = useState(false)
  const [countdown,       setCountdown]       = useState(120)
  const [resendCooldown,  setResendCooldown]  = useState(30)
  const [isResending,     setIsResending]     = useState(false)
  const countdownRef = useRef(null)

  // OTP 6-box inputs
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const otpRefs = useRef([])

  // ── UI state ────────────────────────────────────────────────────
  const [pageVisible,  setPageVisible]  = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [showNew,      setShowNew]      = useState(false)
  const [showConfirm,  setShowConfirm]  = useState(false)

  // Redirect if no email in session
  useEffect(() => { if (!email) navigate('/forgot-password') }, [email, navigate])

  useEffect(() => {
    const t = setTimeout(() => setPageVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  // ── Auth handlers (unchanged) ───────────────────────────────────
  useEffect(() => {
    startCountdown()
    return () => clearInterval(countdownRef.current)
  }, [])

  const startCountdown = () => {
    clearInterval(countdownRef.current)
    setCountdown(120)
    setResendCooldown(30)
    countdownRef.current = setInterval(() => {
      setCountdown(prev => { if (prev <= 1) { clearInterval(countdownRef.current); return 0 } return prev - 1 })
      setResendCooldown(prev => Math.max(0, prev - 1))
    }, 1000)
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`

  const handleOtpDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...otpDigits]
    next[index] = digit
    setOtpDigits(next)
    if (digit && index < 5) otpRefs.current[index + 1]?.focus()
    setOtp(next.join(''))
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = Array(6).fill('')
    pasted.split('').forEach((d, i) => { next[i] = d })
    setOtpDigits(next)
    setOtp(next.join(''))
    otpRefs.current[Math.min(pasted.length, 5)]?.focus()
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    const code = otpDigits.join('')
    if (code.length !== 6)  { setError('Please enter all 6 digits'); return }
    if (countdown === 0)     { setError('OTP has expired. Please request a new one.'); return }
    setIsLoading(true)
    try {
      setOtp(code)
      setStep(2)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')
    if (!newPassword)                      { setError('Password is required'); return }
    if (newPassword.length < 6)            { setError('Password must be at least 6 characters'); return }
    if (newPassword !== confirmPassword)   { setError('Passwords do not match'); return }
    setIsLoading(true)
    try {
      await resetPassword(email, otp, newPassword)
      sessionStorage.removeItem('resetEmail')
      setSuccessMessage('✓ Password updated! Redirecting to Sign In…')
      setTimeout(() => navigate('/signin'), 2000)
    } catch (err) {
      setError(err.message)
      if (err.message.toLowerCase().includes('otp') || err.message.toLowerCase().includes('expired')) {
        setTimeout(() => setStep(1), 1500)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return
    setIsResending(true)
    setError('')
    try {
      await forgotPassword(email)
      setOtpDigits(['', '', '', '', '', ''])
      setOtp('')
      startCountdown()
      setSuccessMessage('✓ New OTP sent!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsResending(false)
    }
  }

  // ── Shared input style ────────────────────────────────────────────
  const inputStyle = (field) => ({
    height: '56px',
    background: focusedField === field ? 'rgba(59,130,246,0.07)' : 'rgba(255,255,255,0.05)',
    border: `1.5px solid ${focusedField === field ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '14px',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(59,130,246,0.18)' : 'none',
    color: '#fff',
    width: '100%',
    paddingLeft: '48px',
    paddingRight: '48px',
    fontSize: '0.9375rem',
    outline: 'none',
    transition: 'all 0.2s ease',
  })

  return (
    <>
      <Navbar />

      <main
        className="relative min-h-screen flex items-center justify-center auth-safe-pad py-24 overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#020918 0%,#040d1a 40%,#060a14 100%)' }}
      >
        <AuthBackground />

        <div
          className={`relative z-10 w-full max-w-md px-4 transition-all duration-700 ease-out ${
            pageVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* ── Logo ─────────────────────────────────────────────── */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-6">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', boxShadow: '0 0 24px rgba(59,130,246,0.4)' }}
              >
                <span className="text-white font-black text-xl">M</span>
              </div>
              <span className="text-2xl font-black text-white tracking-tight">MovieRanger</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              {step === 1 ? 'Verify OTP' : 'New Password'}
            </h1>
            <p className="text-white/50 text-sm">
              {step === 1 ? 'Enter the code sent to your email.' : 'Choose a strong new password.'}
            </p>
          </div>

          {/* ── Glass card ───────────────────────────────────────── */}
          <div className="auth-glass-card px-8 py-10 sm:px-10">

            {/* ── Step indicator ────────────────────────────────── */}
            <div className="flex items-center mb-8" role="list" aria-label="Reset password steps">
              {['Verify OTP', 'New Password'].map((label, i) => {
                const sNum = i + 1
                const isActive    = step === sNum
                const isCompleted = step > sNum
                return (
                  <div key={sNum} className="flex items-center flex-1" role="listitem">
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
                        style={{
                          background: isCompleted || isActive ? 'linear-gradient(135deg,#1d4ed8,#3b82f6)' : 'rgba(255,255,255,0.08)',
                          color: isCompleted || isActive ? '#fff' : 'rgba(255,255,255,0.3)',
                          boxShadow: isActive ? '0 0 20px rgba(59,130,246,0.4)' : 'none',
                          transform: isActive ? 'scale(1.1)' : 'scale(1)',
                        }}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        {isCompleted
                          ? <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M1 5l4 4L13 1" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                          : sNum
                        }
                      </div>
                      <span className="text-[10px] mt-1.5 font-medium" style={{ color: isActive ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)' }}>
                        {label}
                      </span>
                    </div>
                    {i < 1 && (
                      <div className="flex-1 h-px mx-2 transition-all duration-500"
                        style={{ background: step > sNum ? 'linear-gradient(90deg,#2563eb,#3b82f6)' : 'rgba(255,255,255,0.1)' }} />
                    )}
                  </div>
                )
              })}
            </div>

            {/* Alerts */}
            {error && (
              <div className="auth-error-shake mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-red-300">{error}</span>
              </div>
            )}
            {successMessage && (
              <div className="auth-success-pop mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
                <CheckCircle size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-emerald-300">{successMessage}</span>
              </div>
            )}

            {/* ════════════════════════════════════════════════════
                STEP 1 — Enter OTP
               ════════════════════════════════════════════════════ */}
            {step === 1 && (
              <div className="animate-slide-down">
                <h2 className="text-lg font-bold text-white mb-1">Enter OTP</h2>
                <p className="text-white/35 text-xs mb-0.5">Code sent to</p>
                <p className="text-sm font-semibold mb-6 truncate" style={{ color: '#60a5fa' }}>{email}</p>

                <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
                  {/* 6-box OTP */}
                  <div>
                    <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">
                      Verification Code
                    </label>
                    <div className="flex gap-2 sm:gap-3 justify-center" onPaste={handleOtpPaste} aria-label="6-digit OTP input">
                      {otpDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={el => otpRefs.current[i] = el}
                          id={`otp-digit-${i}`}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={e => handleOtpDigit(i, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(i, e)}
                          aria-label={`OTP digit ${i + 1}`}
                          className={`auth-otp-input ${digit ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Timer */}
                  <div className="text-center">
                    {countdown > 0
                      ? <p className={`text-sm font-mono font-semibold ${countdown <= 30 ? 'text-orange-400' : 'text-white/40'}`}>
                          Expires in <span className="text-base">{formatTime(countdown)}</span>
                        </p>
                      : <p className="text-red-400 text-sm font-medium animate-pulse">OTP has expired</p>
                    }
                  </div>

                  {/* Verify button */}
                  <button
                    id="rp-verify-otp"
                    type="submit"
                    disabled={isLoading || otpDigits.join('').length !== 6}
                    className="relative w-full overflow-hidden rounded-2xl font-semibold text-white text-sm group disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    style={{ height: '56px', background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#3b82f6)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)' }}
                  >
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none">
                      <span className="block w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    </span>
                    <span className="relative flex items-center justify-center gap-2.5">
                      {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                      {isLoading ? 'Verifying…' : 'Verify OTP'}
                    </span>
                  </button>
                </form>

                {/* Resend */}
                <div className="mt-5 text-center space-y-2">
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Didn't receive the code?</p>
                  {resendCooldown > 0
                    ? <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>Resend in {resendCooldown}s</p>
                    : <button
                        id="rp-resend"
                        onClick={handleResend}
                        disabled={isResending}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-200 disabled:opacity-50"
                        style={{ color: '#60a5fa' }}
                      >
                        <RefreshCw size={13} className={isResending ? 'animate-spin' : ''} />
                        {isResending ? 'Sending…' : 'Resend OTP'}
                      </button>
                  }
                </div>

                <div className="mt-4 text-center">
                  <Link to="/forgot-password"
                    className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-200 group"
                    style={{ color: 'rgba(255,255,255,0.3)' }}>
                    <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform duration-200" />
                    Change email
                  </Link>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════
                STEP 2 — New Password
               ════════════════════════════════════════════════════ */}
            {step === 2 && (
              <div className="animate-slide-down">
                <h2 className="text-lg font-bold text-white mb-1">New Password</h2>
                <p className="text-white/40 text-sm mb-6">Choose a strong password for your account.</p>

                <form onSubmit={handleResetPassword} noValidate className="space-y-4">
                  {/* New password */}
                  <div>
                    <label htmlFor="rp-new-password" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">New Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'newPassword' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input
                        id="rp-new-password"
                        type={showNew ? 'text' : 'password'}
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        onFocus={() => setFocusedField('newPassword')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="At least 6 characters"
                        autoComplete="new-password"
                        aria-label="New password"
                        style={inputStyle('newPassword')}
                      />
                      <button type="button" onClick={() => setShowNew(v => !v)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-200 focus:outline-none"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                        aria-label={showNew ? 'Hide password' : 'Show password'} tabIndex={-1}>
                        {showNew ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                      </button>
                    </div>
                    <PasswordStrength password={newPassword} />
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label htmlFor="rp-confirm-password" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Confirm Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'confirmPassword' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input
                        id="rp-confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        onFocus={() => setFocusedField('confirmPassword')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Repeat password"
                        autoComplete="new-password"
                        aria-label="Confirm new password"
                        style={inputStyle('confirmPassword')}
                      />
                      <button type="button" onClick={() => setShowConfirm(v => !v)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-200 focus:outline-none"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                        aria-label={showConfirm ? 'Hide password' : 'Show password'} tabIndex={-1}>
                        {showConfirm ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                          : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        }
                      </button>
                    </div>
                    {confirmPassword && (
                      <div className={`flex items-center gap-1.5 mt-2 text-xs font-medium transition-colors duration-200 ${
                        newPassword === confirmPassword ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {newPassword === confirmPassword
                          ? <><CheckCircle size={12} /> Passwords match</>
                          : <><AlertCircle size={12} /> Passwords don't match</>
                        }
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <button
                    id="rp-submit"
                    type="submit"
                    disabled={isLoading}
                    className="relative w-full overflow-hidden rounded-2xl font-semibold text-white text-sm group disabled:opacity-60 disabled:cursor-not-allowed mt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    style={{ height: '56px', background: 'linear-gradient(135deg,#059669,#10b981,#34d399)', boxShadow: '0 4px 20px rgba(16,185,129,0.3)' }}
                  >
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none">
                      <span className="block w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    </span>
                    <span className="relative flex items-center justify-center gap-2.5">
                      {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                      {isLoading ? 'Updating…' : 'Update Password'}
                    </span>
                  </button>
                </form>

                <button type="button"
                  onClick={() => { setStep(1); setError(''); setNewPassword(''); setConfirmPassword('') }}
                  className="w-full mt-4 py-3 text-sm font-medium text-center transition-colors duration-200 flex items-center justify-center gap-2 group rounded-xl"
                  style={{ color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform duration-200" />
                  Back to OTP
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}

export default ResetPasswordPage
