import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, AlertCircle, AtSign } from 'lucide-react'
import { loginUser } from '../services/authService'
import Navbar from '../components/Navbar'
import AuthBackground from '../components/auth/AuthBackground'

/* ── Inline SVG logos for social providers ─────────────────────── */
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
)

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.54-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02.005 2.05.14 3 .4 2.28-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
)

const SOCIAL_PROVIDERS = [
  { label: 'Google', Icon: GoogleIcon },
  { label: 'GitHub', Icon: GitHubIcon },
  { label: 'Apple',  Icon: AppleIcon  },
]

/* ── SignInPage ─────────────────────────────────────────────────── */
const SignInPage = () => {
  const navigate = useNavigate()

  // ── Auth state (unchanged) ──────────────────────────────────────
  const [email,       setEmail]       = useState('')
  const [password,    setPassword]    = useState('')
  const [error,       setError]       = useState('')
  const [isLoading,   setIsLoading]   = useState(false)
  const [showPassword,setShowPassword]= useState(false)

  // ── UI state ────────────────────────────────────────────────────
  const [focusedField, setFocusedField] = useState(null)
  const [formVisible,  setFormVisible]  = useState(false)
  const [rememberMe,   setRememberMe]   = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setFormVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  // ── Auth handler (unchanged logic, identifier can be email OR username) ────
  const handleSignIn = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) { setError('Email or username is required'); return }
    // Only validate email format when the value contains '@'
    if (email.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address'); return
    }
    if (!password)     { setError('Password is required'); return }
    setIsLoading(true)
    try {
      const data = await loginUser(email, password)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setIsLoading(false)
      navigate('/home')
    } catch (err) {
      setError(err.message || 'Sign in failed')
      setIsLoading(false)
    }
  }

  // ── Helpers ─────────────────────────────────────────────────────
  const inputStyle = (field) => ({
    height: '56px',
    background: focusedField === field ? 'rgba(59,130,246,0.07)' : 'rgba(255,255,255,0.05)',
    border: `1.5px solid ${focusedField === field ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '14px',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(59,130,246,0.18)' : 'none',
    color: '#fff',
    width: '100%',
    paddingLeft: '48px',
    paddingRight: field === 'password' ? '48px' : '16px',
    fontSize: '0.9375rem',
    outline: 'none',
    transition: 'all 0.2s ease',
  })

  return (
    <>
      <Navbar />

      <main
        className="relative min-h-screen flex items-center justify-center auth-safe-pad py-24"
        style={{ background: 'linear-gradient(135deg,#020918 0%,#040d1a 40%,#060a14 100%)' }}
      >
        <AuthBackground />

        {/* Page content */}
        <div
          className={`relative z-10 w-full max-w-md px-4 transition-all duration-700 ease-out ${
            formVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* ── Logo ─────────────────────────────────────────────── */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-6">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', boxShadow: '0 0 24px rgba(59,130,246,0.4)' }}
              >
                <span className="text-white font-black text-xl tracking-tighter">M</span>
              </div>
              <span className="text-2xl font-black text-white tracking-tight">MovieRanger</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Welcome Back</h1>
            <p className="text-white/50 text-base">Sign in to continue your movie collection.</p>
          </div>

          {/* ── Glass card ───────────────────────────────────────── */}
          <div className="auth-glass-card px-8 py-10 sm:px-10">

            {/* Error alert */}
            {error && (
              <div
                className="auth-error-shake mb-6 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}
              >
                <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-red-300">{error}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} noValidate className="space-y-5">
              {/* Email or Username */}
              <div>
                <label htmlFor="signin-email" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">
                  Email or Username
                </label>
                <div className="relative">
                  <AtSign
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 pointer-events-none"
                    style={{ color: focusedField === 'email' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }}
                  />
                  <input
                    id="signin-email"
                    type="text"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="you@example.com or username"
                    autoComplete="username"
                    aria-label="Email address or username"
                    style={inputStyle('email')}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label htmlFor="signin-password" className="text-xs font-semibold text-white/50 uppercase tracking-widest">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium transition-colors duration-200"
                    style={{ color: '#60a5fa' }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 pointer-events-none"
                    style={{ color: focusedField === 'password' ? '#60a5fa' : 'rgba(255,255,255,0.3)' }}
                  />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-label="Password"
                    style={inputStyle('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-200 focus:outline-none"
                    style={{ color: 'rgba(255,255,255,0.35)' }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  aria-label="Remember me"
                  onClick={() => setRememberMe(v => !v)}
                  className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  style={{
                    background: rememberMe ? 'linear-gradient(135deg,#2563eb,#3b82f6)' : 'rgba(255,255,255,0.06)',
                    border: `1.5px solid ${rememberMe ? 'rgba(59,130,246,0.8)' : 'rgba(255,255,255,0.15)'}`,
                  }}
                >
                  {rememberMe && (
                    <svg width="10" height="7" viewBox="0 0 10 7" fill="none" aria-hidden="true">
                      <path d="M1 3.5L3.5 6L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>
                <span className="text-sm text-white/45 select-none">Remember me</span>
              </div>

              {/* Primary CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="relative w-full overflow-hidden rounded-2xl font-semibold text-white text-sm group disabled:opacity-60 disabled:cursor-not-allowed mt-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                style={{
                  height: '56px',
                  background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#3b82f6)',
                  boxShadow: '0 4px 20px rgba(37,99,235,0.35)',
                }}
              >
                {/* Shimmer sweep */}
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none">
                  <span className="block w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </span>
                {/* Hover glow lift */}
                <span className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ boxShadow: 'inset 0 0 30px rgba(255,255,255,0.08)' }} />
                <span className="relative flex items-center justify-center gap-2.5">
                  {isLoading && (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  {isLoading ? 'Signing in…' : 'Sign In'}
                </span>
              </button>
            </form>

            {/* ── Social sign-in ────────────────────────────────── */}
            <div className="relative my-7 flex items-center gap-4">
              <span className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
              <span className="text-xs text-white/30 whitespace-nowrap">or continue with</span>
              <span className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {SOCIAL_PROVIDERS.map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  className="auth-social-btn focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title={`${label} sign-in — coming soon`}
                  aria-label={`Continue with ${label}`}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* ── Footer links ──────────────────────────────────── */}
            <div className="mt-8 space-y-4 text-center">
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Don't have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold transition-colors duration-200"
                  style={{ color: '#60a5fa' }}
                >
                  Create Account
                </Link>
              </p>
              <button
                type="button"
                onClick={() => { sessionStorage.setItem('skipRegister', 'true'); navigate('/home') }}
                className="w-full py-3 text-sm font-medium transition-colors duration-200 rounded-xl"
                style={{ color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                Skip and Browse (Optional)
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default SignInPage
