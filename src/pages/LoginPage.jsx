import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, User, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { registerUser, verifyEmail, resendOtp } from '../services/authService'
import Navbar from '../components/Navbar'
import AuthBackground from '../components/auth/AuthBackground'
import PasswordStrength from '../components/auth/PasswordStrength'

/* ── Step labels ────────────────────────────────────────────────── */
const STEPS = ['Account', 'Password', 'Verify']

/* ── LoginPage (Sign Up — 3-step wizard) ────────────────────────── */
const LoginPage = () => {
  const navigate = useNavigate()

  // ── Auth state (unchanged) ──────────────────────────────────────
  const [email,           setEmail]           = useState('')
  const [otp,             setOtp]             = useState('')
  const [username,        setUsername]        = useState('')
  const [fullName,        setFullName]        = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountError,    setAccountError]    = useState('')
  const [passwordError,   setPasswordError]   = useState('')
  const [otpError,        setOtpError]        = useState('')
  const [otpSent,         setOtpSent]         = useState(false)
  const [resendTimer,     setResendTimer]      = useState(0)
  const [isLoading,       setIsLoading]       = useState(false)
  const [currentStep,     setCurrentStep]     = useState(1)
  const [successMessage,  setSuccessMessage]  = useState('')

  // ── UI state ────────────────────────────────────────────────────
  const [focusedField, setFocusedField] = useState(null)
  const [pageVisible,  setPageVisible]  = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm,  setShowConfirm]  = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setPageVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  // ── Auth handlers (unchanged) ───────────────────────────────────
  const handleCreateAccount = (e) => {
    e.preventDefault()
    setAccountError('')
    if (!username.trim())                                        { setAccountError('Username is required'); return }
    if (!fullName.trim())                                        { setAccountError('Full name is required'); return }
    if (!email.trim())                                           { setAccountError('Email is required'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))              { setAccountError('Please enter a valid email'); return }
    if (username.length < 3)                                     { setAccountError('Username must be at least 3 characters'); return }
    setCurrentStep(2)
  }

  const handleCreatePassword = async (e) => {
    e.preventDefault()
    setPasswordError('')
    if (!password)                     { setPasswordError('Password is required'); return }
    if (password.length < 6)           { setPasswordError('Password must be at least 6 characters'); return }
    if (password !== confirmPassword)  { setPasswordError('Passwords do not match'); return }
    setIsLoading(true)
    try {
      await registerUser({ username, fullName, email, password })
      setOtpSent(true)
      setSuccessMessage(`✓ OTP sent to ${email}`)
      setCurrentStep(3)
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setOtpError('')
    if (!otp.trim())       { setOtpError('OTP is required'); return }
    if (otp.length !== 6)  { setOtpError('OTP must be 6 digits'); return }
    setIsLoading(true)
    try {
      await verifyEmail(email, otp)
      setSuccessMessage('✓ Email verified! Redirecting to Sign In…')
      setTimeout(() => navigate('/signin'), 1500)
    } catch (err) {
      setOtpError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    setResendTimer(60)
    const interval = setInterval(() => {
      setResendTimer(prev => { if (prev <= 1) { clearInterval(interval); return 0 } return prev - 1 })
    }, 1000)
    try {
      await resendOtp(email)
      setOtp('')
      setOtpError('')
    } catch (err) {
      setOtpError(`Failed to resend OTP: ${err.message}`)
    }
  }

  // ── Shared input style helper ────────────────────────────────────
  const inputStyle = (field, extra = {}) => ({
    height: '56px',
    background: focusedField === field ? 'rgba(59,130,246,0.07)' : 'rgba(255,255,255,0.05)',
    border: `1.5px solid ${focusedField === field ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '14px',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(59,130,246,0.18)' : 'none',
    color: '#fff',
    width: '100%',
    paddingRight: '16px',
    fontSize: '0.9375rem',
    outline: 'none',
    transition: 'all 0.2s ease',
    ...extra,
  })

  const primaryBtn = (
    <button
      type="submit"
      disabled={isLoading}
      className="relative w-full overflow-hidden rounded-2xl font-semibold text-white text-sm group disabled:opacity-60 disabled:cursor-not-allowed mt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      style={{ height: '56px', background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#3b82f6)', boxShadow: '0 4px 20px rgba(37,99,235,0.35)' }}
    >
      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none">
        <span className="block w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </span>
      <span className="relative flex items-center justify-center gap-2.5">
        {isLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
        {currentStep === 1 && (isLoading ? 'Processing…' : 'Continue')}
        {currentStep === 2 && (isLoading ? 'Sending OTP…' : 'Continue to Verify')}
        {currentStep === 3 && (isLoading ? 'Verifying…' : 'Verify & Create Account')}
      </span>
    </button>
  )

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
            <div className="inline-flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', boxShadow: '0 0 24px rgba(59,130,246,0.4)' }}
              >
                <span className="text-white font-black text-xl">M</span>
              </div>
              <span className="text-2xl font-black text-white tracking-tight">MovieRanger</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Create Your Account</h1>
            <p className="text-white/50 text-sm">Join MovieRanger and start your collection.</p>
          </div>

          {/* ── Glass card ───────────────────────────────────────── */}
          <div className="auth-glass-card px-8 py-10 sm:px-10">

            {/* ── Step indicator ────────────────────────────────── */}
            <div className="flex items-center mb-8" role="list" aria-label="Registration steps">
              {STEPS.map((label, i) => {
                const stepNum = i + 1
                const isActive    = currentStep === stepNum
                const isCompleted = currentStep > stepNum
                return (
                  <div key={stepNum} className="flex items-center flex-1" role="listitem">
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                          isCompleted ? 'auth-step-active' : ''
                        }`}
                        style={{
                          background: isCompleted || isActive
                            ? 'linear-gradient(135deg,#1d4ed8,#3b82f6)'
                            : 'rgba(255,255,255,0.08)',
                          color: isCompleted || isActive ? '#fff' : 'rgba(255,255,255,0.3)',
                          boxShadow: isActive ? '0 0 20px rgba(59,130,246,0.4)' : 'none',
                          transform: isActive ? 'scale(1.1)' : 'scale(1)',
                        }}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        {isCompleted
                          ? <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M1 5l4 4L13 1" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
                          : stepNum
                        }
                      </div>
                      <span className="text-[10px] mt-1.5 font-medium" style={{ color: isActive ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)' }}>
                        {label}
                      </span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div
                        className="flex-1 h-px mx-2 transition-all duration-500"
                        style={{ background: currentStep > stepNum ? 'linear-gradient(90deg,#2563eb,#3b82f6)' : 'rgba(255,255,255,0.1)' }}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            {/* ════════════════════════════════════════════════════
                STEP 1 — Account Info
               ════════════════════════════════════════════════════ */}
            {currentStep === 1 && (
              <div className="animate-slide-down">
                <h2 className="text-xl font-bold text-white mb-1">Account Details</h2>
                <p className="text-white/40 text-sm mb-6">Tell us a little about yourself.</p>

                {accountError && (
                  <div className="auth-error-shake mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                    <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-red-300">{accountError}</span>
                  </div>
                )}

                <form onSubmit={handleCreateAccount} noValidate className="space-y-4">
                  {/* Username */}
                  <div>
                    <label htmlFor="username" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Username</label>
                    <div className="relative">
                      <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'username' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input id="username" type="text" value={username}
                        onChange={e => setUsername(e.target.value)}
                        onFocus={() => setFocusedField('username')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="coolmovielover"
                        autoComplete="username"
                        aria-label="Username"
                        style={{ ...inputStyle('username'), paddingLeft: '48px' }} />
                    </div>
                  </div>

                  {/* Full name */}
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Full Name</label>
                    <div className="relative">
                      <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'fullName' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input id="fullName" type="text" value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        onFocus={() => setFocusedField('fullName')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="John Doe"
                        autoComplete="name"
                        aria-label="Full name"
                        style={{ ...inputStyle('fullName'), paddingLeft: '48px' }} />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Email Address</label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'email' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input id="email" type="email" value={email}
                        onChange={e => setEmail(e.target.value)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        aria-label="Email address"
                        style={{ ...inputStyle('email'), paddingLeft: '48px' }} />
                    </div>
                  </div>

                  {primaryBtn}
                </form>

                <p className="text-center text-sm mt-6" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  Already have an account?{' '}
                  <Link to="/signin" className="font-semibold transition-colors duration-200" style={{ color: '#60a5fa' }}>Sign in</Link>
                </p>
              </div>
            )}

            {/* ════════════════════════════════════════════════════
                STEP 2 — Create Password
               ════════════════════════════════════════════════════ */}
            {currentStep === 2 && (
              <div className="animate-slide-down">
                <h2 className="text-xl font-bold text-white mb-1">Create Password</h2>
                <p className="text-white/40 text-sm mb-6">Choose a strong password for your account.</p>

                {passwordError && (
                  <div className="auth-error-shake mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                    <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-red-300">{passwordError}</span>
                  </div>
                )}

                <form onSubmit={handleCreatePassword} noValidate className="space-y-4">
                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'password' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input id="password" type={showPassword ? 'text' : 'password'} value={password}
                        onChange={e => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="At least 6 characters"
                        autoComplete="new-password"
                        aria-label="Password"
                        style={{ ...inputStyle('password'), paddingLeft: '48px', paddingRight: '48px' }} />
                      <button type="button" onClick={() => setShowPassword(v => !v)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-200 focus:outline-none"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                        aria-label={showPassword ? 'Hide password' : 'Show password'} tabIndex={-1}>
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    <PasswordStrength password={password} />
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label htmlFor="confirmPassword" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">Confirm Password</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                        style={{ color: focusedField === 'confirmPassword' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }} />
                      <input id="confirmPassword" type={showConfirm ? 'text' : 'password'} value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        onFocus={() => setFocusedField('confirmPassword')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Repeat password"
                        autoComplete="new-password"
                        aria-label="Confirm password"
                        style={{ ...inputStyle('confirmPassword'), paddingLeft: '48px', paddingRight: '48px' }} />
                      <button type="button" onClick={() => setShowConfirm(v => !v)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-200 focus:outline-none"
                        style={{ color: 'rgba(255,255,255,0.35)' }}
                        aria-label={showConfirm ? 'Hide password' : 'Show password'} tabIndex={-1}>
                        {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {confirmPassword && (
                      <div className={`flex items-center gap-1.5 mt-2 text-xs font-medium transition-colors duration-200 ${
                        password === confirmPassword ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {password === confirmPassword
                          ? <><CheckCircle size={12} /> Passwords match</>
                          : <><AlertCircle size={12} /> Passwords don't match</>
                        }
                      </div>
                    )}
                  </div>

                  {primaryBtn}
                </form>

                <button type="button"
                  onClick={() => { setCurrentStep(1); setPassword(''); setConfirmPassword(''); setPasswordError('') }}
                  className="w-full mt-4 py-3 text-sm font-medium text-center transition-colors duration-200 flex items-center justify-center gap-2 group rounded-xl"
                  style={{ color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="group-hover:-translate-x-0.5 transition-transform duration-200">
                    <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Back to Account
                </button>
              </div>
            )}

            {/* ════════════════════════════════════════════════════
                STEP 3 — Verify OTP
               ════════════════════════════════════════════════════ */}
            {currentStep === 3 && (
              <div className="animate-slide-down">
                <h2 className="text-xl font-bold text-white mb-1">Verify Email</h2>
                <p className="text-white/40 text-xs mb-0.5">Enter the 6-digit code sent to</p>
                <p className="font-semibold text-sm mb-6 truncate" style={{ color: '#60a5fa' }}>{email}</p>

                {successMessage && (
                  <div className="auth-success-pop mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
                    <CheckCircle size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-emerald-300">{successMessage}</span>
                  </div>
                )}
                {otpError && (
                  <div className="auth-error-shake mb-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                    <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                    <span className="text-red-300">{otpError}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="otp" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Verification Code</label>
                    <input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      aria-label="6-digit OTP code"
                      style={{
                        height: '64px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1.5px solid rgba(255,255,255,0.12)',
                        borderRadius: '16px',
                        color: '#fff',
                        width: '100%',
                        textAlign: 'center',
                        fontSize: '1.75rem',
                        fontWeight: '700',
                        letterSpacing: '0.35em',
                        fontFamily: "'Inter', monospace",
                        outline: 'none',
                        transition: 'all 0.2s ease',
                      }}
                      onFocus={e => {
                        e.target.style.borderColor = 'rgba(59,130,246,0.6)'
                        e.target.style.background   = 'rgba(59,130,246,0.07)'
                        e.target.style.boxShadow    = '0 0 0 3px rgba(59,130,246,0.18)'
                      }}
                      onBlur={e => {
                        e.target.style.borderColor = 'rgba(255,255,255,0.12)'
                        e.target.style.background   = 'rgba(255,255,255,0.05)'
                        e.target.style.boxShadow    = 'none'
                      }}
                    />
                  </div>
                  {primaryBtn}
                </form>

                <div className="mt-5 text-center space-y-2">
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Didn't receive the code?</p>
                  {resendTimer > 0
                    ? <p className="text-sm font-medium animate-pulse" style={{ color: 'rgba(255,255,255,0.4)' }}>Resend in {resendTimer}s</p>
                    : <button onClick={handleResendOtp} className="text-sm font-semibold transition-colors duration-200" style={{ color: '#60a5fa' }}>Resend OTP</button>
                  }
                </div>

                <button type="button"
                  onClick={() => { setCurrentStep(2); setOtp(''); setOtpError(''); setOtpSent(false); setSuccessMessage('') }}
                  className="w-full mt-4 py-3 text-sm font-medium text-center transition-colors duration-200 flex items-center justify-center gap-2 group rounded-xl"
                  style={{ color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="group-hover:-translate-x-0.5 transition-transform duration-200">
                    <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Back to Password
                </button>
              </div>
            )}
          </div>

          {/* Admin link */}
          <p className="text-center mt-6 text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
            <Link to="/admin" className="hover:text-white/40 transition-colors duration-200">Admin Login</Link>
          </p>
        </div>
      </main>
    </>
  )
}

export default LoginPage
