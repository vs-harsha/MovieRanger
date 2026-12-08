import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, AlertCircle, CheckCircle, ArrowLeft, Send } from 'lucide-react'
import { forgotPassword } from '../services/authService'
import Navbar from '../components/Navbar'
import AuthBackground from '../components/auth/AuthBackground'

const ForgotPasswordPage = () => {
  const navigate = useNavigate()

  // ── Auth state (unchanged) ──────────────────────────────────────
  const [email,          setEmail]          = useState('')
  const [error,          setError]          = useState('')
  const [isLoading,      setIsLoading]      = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // ── UI state ────────────────────────────────────────────────────
  const [focusedField, setFocusedField] = useState(null)
  const [pageVisible,  setPageVisible]  = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setPageVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  // ── Auth handler (unchanged) ────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    if (!email.trim())                               { setError('Email is required'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))  { setError('Please enter a valid email'); return }

    setIsLoading(true)
    try {
      await forgotPassword(email)
      sessionStorage.setItem('resetEmail', email)
      setSuccessMessage(`✓ OTP sent to ${email}`)
      setTimeout(() => navigate('/reset-password'), 1200)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const emailFocused = focusedField === 'fp-email'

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

            {/* Animated icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-full blur-xl animate-pulse"
                  style={{ background: 'rgba(59,130,246,0.3)' }}
                />
                <div
                  className="relative w-20 h-20 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg,rgba(37,99,235,0.2),rgba(99,102,241,0.2))',
                    border: '1.5px solid rgba(59,130,246,0.4)',
                    boxShadow: '0 0 40px rgba(59,130,246,0.25)',
                  }}
                >
                  <Mail size={32} style={{ color: '#60a5fa' }} />
                </div>
              </div>
            </div>

            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Reset Password</h1>
            <p className="text-white/50 text-sm max-w-xs mx-auto">
              Enter your email and we'll send you a 6-digit OTP to reset your password.
            </p>
          </div>

          {/* ── Glass card ───────────────────────────────────────── */}
          <div className="auth-glass-card px-8 py-10 sm:px-10">

            {/* Error */}
            {error && (
              <div
                className="auth-error-shake mb-6 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}
              >
                <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-red-300">{error}</span>
              </div>
            )}

            {/* Success */}
            {successMessage && (
              <div
                className="auth-success-pop mb-6 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}
              >
                <CheckCircle size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-emerald-300">{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Email */}
              <div className="mb-6">
                <label htmlFor="fp-email" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
                    style={{ color: emailFocused ? '#60a5fa' : 'rgba(255,255,255,0.3)' }}
                  />
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('fp-email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    aria-label="Email address"
                    style={{
                      height: '56px',
                      background: emailFocused ? 'rgba(59,130,246,0.07)' : 'rgba(255,255,255,0.05)',
                      border: `1.5px solid ${emailFocused ? 'rgba(59,130,246,0.6)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: '14px',
                      boxShadow: emailFocused ? '0 0 0 3px rgba(59,130,246,0.18)' : 'none',
                      color: '#fff',
                      width: '100%',
                      paddingLeft: '48px',
                      paddingRight: '16px',
                      fontSize: '0.9375rem',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                    }}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                id="fp-submit"
                type="submit"
                disabled={isLoading}
                className="relative w-full overflow-hidden rounded-2xl font-semibold text-white text-sm group disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                style={{
                  height: '56px',
                  background: 'linear-gradient(135deg,#1d4ed8,#2563eb,#3b82f6)',
                  boxShadow: '0 4px 20px rgba(37,99,235,0.35)',
                }}
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none">
                  <span className="block w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </span>
                <span className="relative flex items-center justify-center gap-2.5">
                  {isLoading
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending OTP…</>
                    : <><Send size={15} /> Send Reset OTP</>
                  }
                </span>
              </button>
            </form>

            {/* Back link */}
            <div className="mt-8 text-center">
              <Link
                to="/signin"
                className="inline-flex items-center gap-2 text-sm font-medium transition-colors duration-200 group"
                style={{ color: 'rgba(255,255,255,0.4)' }}
              >
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform duration-200" />
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default ForgotPasswordPage
