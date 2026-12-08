import { useState, useEffect, useRef, memo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, Menu, X, ChevronDown, LogOut, User as UserIcon, Settings, Bookmark } from 'lucide-react'

const Navbar = memo(() => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isBlurayDropdownOpen, setIsBlurayDropdownOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [user, setUser] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const profileRef = useRef(null)
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)

  // Check localStorage for logged-in user (JWT token + user data)
  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (err) {
        console.error('Error parsing user data:', err)
      }
    }
  }, [])

  // Consolidated click-outside handler — previously there were TWO separate
  // `document.addEventListener('mousedown', ...)` calls, each adding a listener.
  // Merging them into one reduces the number of event callbacks fired per click.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Auto-focus input when search expands
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isSearchOpen])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isMobileMenuOpen])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('skipRegister')
    setUser(null)
    setIsMobileMenuOpen(false)
    setIsProfileDropdownOpen(false)
    navigate('/signin')
  }

  const handleEditProfile = () => {
    setIsProfileDropdownOpen(false)
    navigate('/profile/edit')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
      setIsMobileMenuOpen(false)
    }
  }

  const scrollToSection = (id) => {
    closeMobileMenu()
    if (location.pathname === '/' || location.pathname === '/home') {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate(`/#${id}`)
    }
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
    setIsBlurayDropdownOpen(false)
    setIsProfileDropdownOpen(false)
  }

  return (
    /* backdrop-blur-xl (40px) instead of backdrop-blur-2xl (100px).
       Backdrop filter cost scales with blur radius. 40px is visually
       indistinguishable from 100px on a translucent dark background,
       but is significantly cheaper for the GPU compositor. */
    <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-black/30 border-b border-white/20 shadow-2xl shadow-black/50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-12 gap-2 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-1.5 sm:space-x-2 group flex-shrink-0" onClick={closeMobileMenu}>
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="hidden sm:inline text-base font-semibold text-white/90 tracking-tight">
              MovieRanger
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8 flex-1 justify-center">
            <Link to="/" className="text-sm text-white/70 hover:text-white font-medium">Home</Link>
            <button onClick={() => scrollToSection('latest')} className="text-sm text-white/70 hover:text-white font-medium">Latest</button>

            {/* Collections Dropdown */}
            <div className="relative group">
              <button className="flex items-center space-x-1 text-sm text-white/70 hover:text-white font-medium">
                <span>Collections</span>
                <ChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-300" />
              </button>
              <div className="absolute left-0 mt-0 w-64 max-h-[70vh] overflow-y-auto bg-black/80 backdrop-blur-[40px] border border-white/20 rounded-xl shadow-2xl shadow-black/50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-200 py-2 z-50 overscroll-contain">
                <p className="px-4 py-1 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Format</p>
                <Link to="/bluray" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">Blu-ray</Link>
                <Link to="/bluray?quality=iso" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">ISO</Link>
                <Link to="/bluray?quality=remux" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">REMUX</Link>
                <Link to="/bluray?quality=webdl" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">WEB-DL</Link>
                <div className="border-t border-white/10 my-1.5" />
                <p className="px-4 py-1 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Quality</p>
                <Link to="/bluray?quality=3d" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">3D</Link>
                <Link to="/bluray?quality=dv" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">Dolby Vision (DV)</Link>
                <Link to="/bluray?quality=hdr" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">HDR</Link>
                <Link to="/bluray?quality=hdr10plus" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">HDR10Plus</Link>
                <Link to="/bluray?quality=imax" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">IMAX</Link>
                <Link to="/bluray?quality=openmatte" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">Open Matte</Link>
                <Link to="/bluray?quality=60fps" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">60FPS</Link>
                <div className="border-t border-white/10 my-1.5" />
                <p className="px-4 py-1 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Resolution</p>
                <Link to="/bluray?quality=2160p" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">2160p</Link>
                <Link to="/bluray?quality=1080p" className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg mx-1">1080p</Link>
              </div>
            </div>
          </div>

          {/* Desktop Search — icon collapses to input */}
          <div ref={searchRef} className="hidden lg:flex items-center">
            <form
              onSubmit={(e) => {
                handleSearch(e)
                setIsSearchOpen(false)
              }}
              className={`flex items-center overflow-hidden rounded-full border ${
                isSearchOpen
                  ? 'w-56 bg-white/10 border-white/25'
                  : 'w-8 bg-transparent border-transparent'
              }`}
              style={{ transition: 'width 0.3s ease, background-color 0.3s ease, border-color 0.3s ease' }}
            >
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white"
              >
                <Search size={16} />
              </button>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`bg-transparent text-sm text-white placeholder-white/40 focus:outline-none ${
                  isSearchOpen ? 'w-full pr-3 opacity-100' : 'w-0 opacity-0'
                }`}
                style={{ transition: 'opacity 0.3s ease' }}
              />
            </form>
          </div>

          {/* Desktop Login Button or User Profile */}
          {user ? (
            <div className="hidden md:flex items-center">
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-semibold hover:shadow-lg hover:shadow-blue-500/50 group overflow-hidden"
                  style={{ transition: 'box-shadow 0.3s ease' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
                  <span className="relative text-lg">{user.username?.[0]?.toUpperCase()}</span>
                </button>

                {/* Dropdown Menu */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-black/20 backdrop-blur-2xl border border-white/20 rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-slide-down z-50">
                    <div className="px-4 py-3 border-b border-white/10 bg-white/5">
                      <p className="text-white font-semibold text-sm">{user.username}</p>
                      <p className="text-white/60 text-xs">{user.email}</p>
                    </div>

                    <div className="space-y-0.5 py-2">
                      <button
                        onClick={handleEditProfile}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-white/70 hover:text-white hover:bg-white/10 text-sm font-medium group"
                        style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                      >
                        <UserIcon size={18} className="group-hover:text-blue-400 transition-colors" />
                        <span>Edit Profile</span>
                      </button>
                      <Link
                        to="/watchlist"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-white/70 hover:text-white hover:bg-white/10 text-sm font-medium group"
                        style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                      >
                        <Bookmark size={18} className="group-hover:text-yellow-400 transition-colors" />
                        <span>My Watchlist</span>
                      </Link>
                      <Link
                        to="/theme"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-white/70 hover:text-white hover:bg-white/10 text-sm font-medium group"
                        style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                      >
                        <Settings size={18} className="group-hover:text-purple-400 transition-colors" />
                        <span>Customize Theme</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 flex items-center gap-3 text-white/70 hover:text-blue-400 hover:bg-blue-500/10 text-sm font-medium group border-t border-white/10"
                        style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                      >
                        <LogOut size={18} className="group-hover:text-blue-400 transition-colors" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:flex items-center px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-full"
              style={{ transition: 'background-color 0.2s ease' }}
            >
              Sign In
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-3 border-t border-white/20 bg-black/30 backdrop-blur-xl animate-slide-up max-h-[calc(100vh-56px)] overflow-y-auto overscroll-contain shadow-xl shadow-black/50">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="px-2 py-3 relative border-b border-white/10">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 border border-white/10 rounded-lg pl-3 pr-9 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                style={{ transition: 'border-color 0.2s ease' }}
              />
              <button type="submit" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1.5">
                <Search size={16} />
              </button>
            </form>

            <div className="space-y-1 px-2 py-3">
              <Link to="/" className="block px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg text-sm font-medium touch-target" onClick={closeMobileMenu}>
                Home
              </Link>
              <button onClick={() => scrollToSection('trending')} className="block w-full text-left px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg text-sm font-medium touch-target">
                Trending
              </button>
              <button onClick={() => scrollToSection('latest')} className="block w-full text-left px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg text-sm font-medium touch-target">
                Latest
              </button>

              {/* Mobile Collections Dropdown */}
              <div className="border-t border-white/10 pt-2 mt-2">
                <button
                  onClick={() => setIsBlurayDropdownOpen(!isBlurayDropdownOpen)}
                  className="w-full text-left px-3 py-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between text-sm font-medium touch-target"
                >
                  <span>Collections</span>
                  <ChevronDown size={16} className={`transition-transform duration-300 ${isBlurayDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {isBlurayDropdownOpen && (
                  <div className="ml-3 border-l-2 border-white/20 space-y-0.5 mt-1 pl-3 py-1">
                    <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Format</p>
                    <Link to="/bluray" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>Blu-ray</Link>
                    <Link to="/bluray?quality=iso" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>ISO</Link>
                    <Link to="/bluray?quality=remux" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>REMUX</Link>
                    <Link to="/bluray?quality=webdl" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>WEB-DL</Link>
                    <div className="border-t border-white/10 my-1" />
                    <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Quality</p>
                    <Link to="/bluray?quality=3d" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>3D</Link>
                    <Link to="/bluray?quality=dv" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>Dolby Vision (DV)</Link>
                    <Link to="/bluray?quality=hdr" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>HDR</Link>
                    <Link to="/bluray?quality=hdr10plus" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>HDR10Plus</Link>
                    <Link to="/bluray?quality=imax" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>IMAX</Link>
                    <Link to="/bluray?quality=openmatte" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>Open Matte</Link>
                    <Link to="/bluray?quality=60fps" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>60FPS</Link>
                    <div className="border-t border-white/10 my-1" />
                    <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold text-white/30 uppercase tracking-wider">Resolution</p>
                    <Link to="/bluray?quality=2160p" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>2160p</Link>
                    <Link to="/bluray?quality=1080p" className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded font-medium touch-target" onClick={closeMobileMenu}>1080p</Link>
                  </div>
                )}
              </div>

              {/* Mobile Login Button or User Profile */}
              {user ? (
                <div className="border-t border-white/10 pt-3 mt-3 space-y-3">
                  <div className="px-3 py-3 bg-gradient-to-r from-blue-600/20 to-blue-900/20 border border-white/10 rounded-xl flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {user.username?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{user.username}</p>
                      <p className="text-white/60 text-xs truncate">{user.fullName || 'User'}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleEditProfile}
                    className="w-full px-3 py-2.5 flex items-center gap-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium touch-target"
                    style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                  >
                    <UserIcon size={18} className="text-blue-400" />
                    Edit Profile
                  </button>
                  <Link
                    to="/watchlist"
                    onClick={closeMobileMenu}
                    className="w-full px-3 py-2.5 flex items-center gap-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium touch-target"
                    style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                  >
                    <Bookmark size={18} className="text-yellow-400" />
                    My Watchlist
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full px-3 py-2.5 flex items-center gap-3 text-white/70 hover:text-blue-400 bg-white/5 hover:bg-blue-500/10 rounded-lg text-sm font-semibold touch-target"
                    style={{ transition: 'color 0.2s ease, background-color 0.2s ease' }}
                  >
                    <LogOut size={18} className="text-blue-400" />
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="block px-3 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold text-center touch-target mt-3"
                  onClick={closeMobileMenu}
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
})

Navbar.displayName = 'Navbar'

export default Navbar
