import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { User, Mail, Lock, Eye, EyeOff, Save, LogOut, ChevronLeft, CheckCircle, AlertCircle, Bookmark } from 'lucide-react'
import Navbar from '../components/Navbar'

const ProfilePage = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('profile')

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')
  const [pwLoading, setPwLoading] = useState(false)

  // Stats
  const [watchlistCount, setWatchlistCount] = useState(0)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (!token || !storedUser) {
      navigate('/signin')
      return
    }
    try {
      setUser(JSON.parse(storedUser))
    } catch {
      navigate('/signin')
    }
    // Load watchlist count
    try {
      const wl = JSON.parse(localStorage.getItem('movieranger_watchlist') || '[]')
      setWatchlistCount(wl.length)
    } catch { setWatchlistCount(0) }
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('skipRegister')
    navigate('/signin')
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwError('')
    setPwSuccess('')
    if (!currentPassword) { setPwError('Current password is required'); return }
    if (!newPassword) { setPwError('New password is required'); return }
    if (newPassword.length < 6) { setPwError('New password must be at least 6 characters'); return }
    if (newPassword !== confirmPassword) { setPwError('Passwords do not match'); return }

    setPwLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to change password')
      setPwSuccess('Password changed successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPwError(err.message)
    } finally {
      setPwLoading(false)
    }
  }

  if (!user) return null

  const initials = user.username?.[0]?.toUpperCase() || '?'

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-blue-200 to-blue-100 pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">

          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm font-medium mb-6 transition"
          >
            <ChevronLeft size={18} /> Back
          </button>

          {/* Profile Header Card */}
          <div className="bg-white rounded-3xl shadow-lg shadow-blue-100 border border-blue-100 p-6 sm:p-8 mb-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-300/50">
                  {initials}
                </div>
                <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900 mb-0.5">{user.username}</h1>
                <p className="text-gray-500 text-sm truncate">{user.email}</p>
                {user.fullName && (
                  <p className="text-gray-400 text-xs mt-1">{user.fullName}</p>
                )}
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>

            {/* Stats Row */}
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-gray-100 pt-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{watchlistCount}</p>
                <p className="text-xs text-gray-500 mt-0.5">Watchlist</p>
              </div>
              <div className="text-center border-x border-gray-100">
                <p className="text-2xl font-bold text-blue-600">
                  {new Date(user.createdAt || Date.now()).getFullYear()}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Member Since</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-500">✓</p>
                <p className="text-xs text-gray-500 mt-0.5">Verified</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {[
              { key: 'profile', label: 'Account Info', icon: <User size={16} /> },
              { key: 'password', label: 'Change Password', icon: <Lock size={16} /> },
            ].map(({ key, label, icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition ${
                  activeTab === key
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>

          {/* Content Card */}
          <div className="bg-white rounded-3xl shadow-lg shadow-blue-100 border border-blue-100 p-6 sm:p-8">

            {/* Account Info Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Account Information</h2>

                {[
                  { label: 'Username', value: user.username, icon: <User size={16} /> },
                  { label: 'Full Name', value: user.fullName || 'Not set', icon: <User size={16} /> },
                  { label: 'Email Address', value: user.email, icon: <Mail size={16} /> },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-center gap-4 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center text-blue-500 flex-shrink-0">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
                      <p className="text-gray-800 font-semibold truncate">{value}</p>
                    </div>
                  </div>
                ))}

                <div className="pt-4 border-t border-gray-100">
                  <Link
                    to="/watchlist"
                    className="flex items-center gap-3 px-5 py-3.5 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border border-blue-200 rounded-2xl text-blue-700 font-semibold transition group"
                  >
                    <Bookmark size={18} className="text-blue-500 group-hover:fill-blue-500 transition" />
                    <div>
                      <p className="text-sm font-semibold">My Watchlist</p>
                      <p className="text-xs text-blue-400">{watchlistCount} {watchlistCount === 1 ? 'movie' : 'movies'} saved</p>
                    </div>
                    <span className="ml-auto text-blue-400">→</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
              <form onSubmit={handleChangePassword} className="space-y-5">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Change Password</h2>

                {pwError && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
                    <AlertCircle size={18} className="text-red-500 flex-shrink-0" />
                    <p className="text-red-600 text-sm font-medium">{pwError}</p>
                  </div>
                )}
                {pwSuccess && (
                  <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-2xl">
                    <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                    <p className="text-green-600 text-sm font-medium">{pwSuccess}</p>
                  </div>
                )}

                {[
                  { label: 'Current Password', value: currentPassword, set: setCurrentPassword, show: showCurrentPw, setShow: setShowCurrentPw },
                  { label: 'New Password', value: newPassword, set: setNewPassword, show: showNewPw, setShow: setShowNewPw },
                  { label: 'Confirm New Password', value: confirmPassword, set: setConfirmPassword, show: showConfirmPw, setShow: setShowConfirmPw },
                ].map(({ label, value, set, show, setShow }) => (
                  <div key={label}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type={show ? 'text' : 'password'}
                        value={value}
                        onChange={e => set(e.target.value)}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        className="w-full pl-11 pr-11 py-3 bg-blue-50 border border-blue-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShow(!show)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                      >
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={pwLoading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 mt-2"
                >
                  {pwLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {pwLoading ? 'Saving...' : 'Save New Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default ProfilePage
