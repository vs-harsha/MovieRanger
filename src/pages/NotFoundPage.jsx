import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'

const NotFoundPage = () => {
  const navigate = useNavigate()
  const [countdown, setCountdown] = useState(10)

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          navigate('/')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [navigate])

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-[#0d0d0d] via-[#0a111a] to-[#141414] flex items-center justify-center px-4 relative overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-700/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="text-center relative z-10 max-w-lg mx-auto">
          {/* Glowing 404 */}
          <div className="relative mb-6 inline-block">
            <div className="absolute inset-0 text-[8rem] sm:text-[10rem] font-black text-blue-500/20 blur-2xl select-none">
              404
            </div>
            <h1 className="relative text-[8rem] sm:text-[10rem] font-black bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 bg-clip-text text-transparent leading-none select-none">
              404
            </h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Page Not Found
            </h2>
            <p className="text-white/50 text-base">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          {/* Countdown ring */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="none" stroke="#1e3a5f" strokeWidth="3" />
                <circle
                  cx="24" cy="24" r="20" fill="none"
                  stroke="#3b82f6" strokeWidth="3"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 * (1 - countdown / 10)}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
                {countdown}
              </span>
            </div>
            <p className="text-white/40 text-sm">
              Redirecting to home in {countdown}s
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/')}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-blue-600/30 hover:-translate-y-0.5"
            >
              Go Home
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-8 py-3 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-full border border-white/10 hover:border-white/20 transition-all duration-300"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default NotFoundPage
