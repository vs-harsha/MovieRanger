import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, X, Save, Copy, RotateCcw, ChevronDown, ChevronUp, Lock, Loader2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import { saveMovies } from '../utils/movieUtils'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'Admin@2024'

const emptyMovie = {
  title: '', year: new Date().getFullYear(), genre: [], rating: '',
  description: '', poster: '', banner: '', trailer: '',
  studio: '', duration: '', rated: '', copyright: '',
  formats: [], languages: [], audio: [],
  isTrending: false, isLatest: false, isBluray: false, isWebdl: false, is60FPS: false,
  downloadLinks: {},
  badges: {
    hasHD: false,
    has4KUHD: false,
    hasBluray: false,
    has4KBluray: false,
    hasDolbyAtmos: false,
    hasDTSHDMA: false,
    hasDolbyVision: false,
    hasDolbyAtmosTrueHD: false,
    has60FPS: false,
    hasIMAX: false,
    hasHDR: false
  }
}

const AdminPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [authError, setAuthError] = useState('')

  const [movies, setMovies] = useState([])
  const [editing, setEditing] = useState(null)
  const [isNew, setIsNew] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [toast, setToast] = useState('')
  const [saving, setSaving] = useState(false)

  // Form fields
  const [form, setForm] = useState({ ...emptyMovie })
  const [genreInput, setGenreInput] = useState('')
  const [langInput, setLangInput] = useState('')
  const [audioInput, setAudioInput] = useState('')
  const [formatName, setFormatName] = useState('')
  const [formatQuality, setFormatQuality] = useState('1080p')
  const [formatType, setFormatType] = useState('ISO')
  const [dlinkType, setDlinkType] = useState('')
  const [dlinkUrl, setDlinkUrl] = useState('')

  // Fetch movies from API
  const reload = async () => {
    try {
      const res = await fetch('/api/movies')
      if (res.ok) {
        const data = await res.json()
        setMovies(data)
        // Sync to localStorage so frontend pages see all movies immediately
        saveMovies(data)
      }
    } catch { /* fallback silently */ }
  }

  useEffect(() => { if (isAuthenticated) reload() }, [isAuthenticated])

  // Check session
  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') === 'true') setIsAuthenticated(true)
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      sessionStorage.setItem('admin_auth', 'true')
      setAuthError('')
    } else {
      setAuthError('Wrong password')
    }
  }

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const openNew = () => {
    setForm({ ...emptyMovie })
    setIsNew(true)
    setEditing({})
    setGenreInput(''); setLangInput(''); setAudioInput('')
  }

  const openEdit = (movie) => {
    setForm({ ...emptyMovie, ...movie })
    setIsNew(false)
    setEditing(movie)
    setGenreInput(''); setLangInput(''); setAudioInput('')
  }

  const closeForm = () => { setEditing(null); setIsNew(false) }

  // Auto-fix paths: strip absolute/public prefix to web-relative path
  const fixPath = (p) => {
    if (!p) return p
    // Convert backslashes to forward slashes
    let fixed = p.replace(/\\/g, '/')
    // Strip everything up to and including /public/
    const pubIdx = fixed.indexOf('/public/')
    if (pubIdx !== -1) fixed = fixed.slice(pubIdx + '/public'.length)
    return fixed
  }

  const handleSave = async () => {
    if (!form.title.trim()) { showToast('Title is required'); return }
    setSaving(true)

    // Auto-flush any pending inputs before saving
    let updatedForm = { ...form }
    if (genreInput.trim() && !updatedForm.genre.includes(genreInput.trim())) {
      updatedForm.genre = [...updatedForm.genre, genreInput.trim()]
      setGenreInput('')
    }
    if (langInput.trim() && !updatedForm.languages.includes(langInput.trim())) {
      updatedForm.languages = [...updatedForm.languages, langInput.trim()]
      setLangInput('')
    }
    if (audioInput.trim() && !updatedForm.audio.includes(audioInput.trim())) {
      updatedForm.audio = [...updatedForm.audio, audioInput.trim()]
      setAudioInput('')
    }
    if (formatName.trim()) {
      updatedForm.formats = [...updatedForm.formats, { name: formatName.trim(), quality: formatQuality, type: formatType }]
      setFormatName('')
    }
    if (dlinkType.trim() && dlinkUrl.trim()) {
      updatedForm.downloadLinks = { ...updatedForm.downloadLinks, [dlinkType.trim()]: dlinkUrl.trim() }
      setDlinkType(''); setDlinkUrl('')
    }

    const data = {
      ...updatedForm,
      poster: fixPath(updatedForm.poster),
      banner: fixPath(updatedForm.banner),
    }
    try {
      if (isNew) {
        const res = await fetch('/api/movies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (res.ok) showToast(`"${form.title}" added!`)
        else showToast('Failed to add movie')
      } else {
        const res = await fetch(`/api/movies/${editing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (res.ok) showToast(`"${form.title}" updated!`)
        else showToast('Failed to update movie')
      }
      await reload()
      closeForm()
    } catch {
      showToast('Server error — is the API server running?')
    }
    setSaving(false)
  }

  const handleDelete = async (movie) => {
    if (confirm(`Delete "${movie.title}"?`)) {
      try {
        await fetch(`/api/movies/${movie.id}`, { method: 'DELETE' })
        await reload()
        showToast(`"${movie.title}" deleted`)
      } catch {
        showToast('Failed to delete')
      }
    }
  }

  const handleReset = () => {
    showToast('Reset is not available with file-based storage. Edit movies directly.')
  }

  // Helper to extract YouTube ID from any URL format
  const extractYoutubeId = (input) => {
    if (!input) return ''
    // Already just an ID (no slashes or dots)
    if (/^[\w-]{11}$/.test(input.trim())) return input.trim()
    try {
      const url = new URL(input)
      if (url.hostname.includes('youtu.be')) return url.pathname.slice(1).split('/')[0]
      if (url.hostname.includes('youtube.com')) return url.searchParams.get('v') || ''
    } catch { /* not a URL */ }
    return input.trim()
  }

  // Tag helpers
  const addGenre = () => { if (genreInput.trim() && !form.genre.includes(genreInput.trim())) { setForm(f => ({ ...f, genre: [...f.genre, genreInput.trim()] })); setGenreInput('') } }
  const removeGenre = (g) => setForm(f => ({ ...f, genre: f.genre.filter(x => x !== g) }))

  const addLang = () => { if (langInput.trim() && !form.languages.includes(langInput.trim())) { setForm(f => ({ ...f, languages: [...f.languages, langInput.trim()] })); setLangInput('') } }
  const removeLang = (l) => setForm(f => ({ ...f, languages: f.languages.filter(x => x !== l) }))

  const addAudio = () => { if (audioInput.trim() && !form.audio.includes(audioInput.trim())) { setForm(f => ({ ...f, audio: [...f.audio, audioInput.trim()] })); setAudioInput('') } }
  const removeAudio = (a) => setForm(f => ({ ...f, audio: f.audio.filter(x => x !== a) }))

  const addFormat = () => {
    if (!formatName.trim()) return
    setForm(f => ({ ...f, formats: [...f.formats, { name: formatName.trim(), quality: formatQuality, type: formatType }] }))
    setFormatName('')
  }
  const removeFormat = (idx) => setForm(f => ({ ...f, formats: f.formats.filter((_, i) => i !== idx) }))

  const addDlink = () => {
    if (!dlinkType.trim() || !dlinkUrl.trim()) return
    setForm(f => ({ ...f, downloadLinks: { ...f.downloadLinks, [dlinkType.trim()]: dlinkUrl.trim() } }))
    setDlinkType(''); setDlinkUrl('')
  }
  const removeDlink = (key) => {
    setForm(f => {
      const links = { ...f.downloadLinks }
      delete links[key]
      return { ...f, downloadLinks: links }
    })
  }

  const copyJson = (movie) => {
    navigator.clipboard.writeText(JSON.stringify(movie, null, 2))
    showToast('JSON copied to clipboard')
  }

  const inputCls = 'w-full bg-white/60 border border-gray-400 rounded-xl px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-gray-600 transition placeholder-gray-600 [&>option]:bg-blue-100 [&>option]:text-gray-900'
  const labelCls = 'block text-white text-xs font-medium mb-1.5 uppercase tracking-wider'
  const btnCls = 'px-4 py-2 rounded-full text-sm font-medium transition'

  // Password gate
  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <main className="bg-black min-h-screen flex items-center justify-center px-4">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Lock size={24} className="text-blue-500" />
              </div>
                <h1 className="text-2xl font-bold text-white">Admin Access</h1>
                <p className="text-white/70 text-sm mt-1">Enter password to continue</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              {authError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2.5 text-red-400 text-sm text-center">
                  {authError}
                </div>
              )}
              <input
                type="password"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                placeholder="Password"
                autoFocus
                className={inputCls + ' text-center'}
              />
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-full transition text-sm">
                Unlock
              </button>
            </form>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="bg-gradient-to-br from-[#0d0d0d] to-[#1a1a2e] min-h-screen pb-20">
        <div className="pt-20 px-4 sm:px-6 lg:px-12 max-w-6xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Admin Panel</h1>
              <p className="text-gray-400 text-sm mt-1">{movies.length} movies · Changes saved to movies.json</p>
            </div>
            <div className="flex gap-2">
              <button onClick={openNew} className={`${btnCls} bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5`}>
                <Plus size={14} /> Add Movie
              </button>
              <button onClick={handleReset} className={`${btnCls} bg-white/10 text-white/60 hover:text-white border border-white/10 hover:border-white/20 flex items-center gap-1.5`}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          {/* Toast */}
          {toast && (
            <div className="fixed top-20 right-4 z-50 bg-white text-black px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg animate-slide-down">
              {toast}
            </div>
          )}

          {/* Movie List */}
          <div className="space-y-2">
            {movies.map((movie) => (
              <div key={movie.id} className="bg-[#1a1a1a] border border-white/10 rounded-xl overflow-hidden shadow-sm">
                <div
                  className="flex items-center gap-3 p-4 cursor-pointer hover:bg-white/5 transition"
                  onClick={() => setExpandedId(expandedId === movie.id ? null : movie.id)}
                >
                  {movie.poster && (
                    <img src={movie.poster} alt="" className="w-10 h-14 rounded object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-sm truncate">{movie.title}</h3>
                    <p className="text-gray-400 text-xs">{movie.year} · {movie.genre?.join(', ')} · ID: {movie.id}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={(e) => { e.stopPropagation(); openEdit(movie) }} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition">
                      <Pencil size={14} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); copyJson(movie) }} className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition">
                      <Copy size={14} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(movie) }} className="p-2 rounded-lg hover:bg-blue-500/20 text-gray-400 hover:text-blue-500 transition">
                      <Trash2 size={14} />
                    </button>
                    {expandedId === movie.id ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                  </div>
                </div>
                {expandedId === movie.id && (
                  <div className="border-t border-white/10 p-4 text-xs">
                    <pre className="text-gray-300 overflow-x-auto whitespace-pre-wrap bg-black/30 p-2 rounded">{JSON.stringify(movie, null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ===== EDIT / ADD FORM MODAL ===== */}
          {editing !== null && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-6 sm:py-10 px-3 sm:px-4">
              <div className="bg-[#1c1c1e] border border-white/10 rounded-2xl w-full max-w-2xl p-4 sm:p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">{isNew ? 'Add Movie' : `Edit: ${form.title}`}</h2>
                  <button onClick={closeForm} className="p-2 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition"><X size={18} /></button>
                </div>

                <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-2">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Title *</label>
                      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={inputCls} placeholder="Movie Title" />
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) || '' }))} className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Rating (out of 10)</label>
                      <input value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} className={inputCls} placeholder="8.5" />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={`${inputCls} h-20 resize-none`} placeholder="Short description..." />
                  </div>

                  {/* Images & Trailer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Poster Path</label>
                      <input value={form.poster} onChange={e => setForm(f => ({ ...f, poster: e.target.value }))} className={inputCls} placeholder="/posters/movie.jpg" />
                    </div>
                    <div>
                      <label className={labelCls}>Banner Path</label>
                      <input value={form.banner} onChange={e => setForm(f => ({ ...f, banner: e.target.value }))} className={inputCls} placeholder="/banners/movie-banner.jpg" />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Trailer (YouTube URL or ID)</label>
                    <input
                      value={form.trailer}
                      onChange={e => setForm(f => ({ ...f, trailer: extractYoutubeId(e.target.value) }))}
                      className={inputCls}
                      placeholder="Paste YouTube URL → auto-extracts ID"
                    />
                    {form.trailer && <p className="text-white/30 text-xs mt-1">ID: {form.trailer}</p>}
                  </div>

                  {/* Extra Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Studio</label>
                      <input value={form.studio || ''} onChange={e => setForm(f => ({ ...f, studio: e.target.value }))} className={inputCls} placeholder="WARNER BROS." />
                    </div>
                    <div>
                      <label className={labelCls}>Duration</label>
                      <input value={form.duration || ''} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} className={inputCls} placeholder="2 hr 30 min" />
                    </div>
                    <div>
                      <label className={labelCls}>Rated</label>
                      <input value={form.rated || ''} onChange={e => setForm(f => ({ ...f, rated: e.target.value }))} className={inputCls} placeholder="U/A 16+" />
                    </div>
                    <div>
                      <label className={labelCls}>Copyright</label>
                      <input value={form.copyright || ''} onChange={e => setForm(f => ({ ...f, copyright: e.target.value }))} className={inputCls} placeholder="2024 Studio Name." />
                    </div>
                  </div>

                  {/* Genre Tags */}
                  <div>
                    <label className={labelCls}>Genre</label>
                    <div className="flex gap-2 mb-2">
                      <input value={genreInput} onChange={e => setGenreInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addGenre())} className={`${inputCls} flex-1`} placeholder="Action, Drama..." />
                      <button onClick={addGenre} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">{form.genre.map(g => (
                      <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/70 text-xs">
                        {g} <button onClick={() => removeGenre(g)} className="text-white/30 hover:text-white"><X size={10} /></button>
                      </span>
                    ))}</div>
                  </div>

                  {/* Languages */}
                  <div>
                    <label className={labelCls}>Languages</label>
                    <div className="flex gap-2 mb-2">
                      <input value={langInput} onChange={e => setLangInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addLang())} className={`${inputCls} flex-1`} placeholder="EN, HI, Telugu..." />
                      <button onClick={addLang} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">{form.languages.map(l => (
                      <span key={l} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/70 text-xs">
                        {l} <button onClick={() => removeLang(l)} className="text-white/30 hover:text-white"><X size={10} /></button>
                      </span>
                    ))}</div>
                  </div>

                  {/* Audio */}
                  <div>
                    <label className={labelCls}>Audio</label>
                    <div className="flex gap-2 mb-2">
                      <input value={audioInput} onChange={e => setAudioInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAudio())} className={`${inputCls} flex-1`} placeholder="Dolby Atmos, DTS-HD MA..." />
                      <button onClick={addAudio} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">{form.audio.map(a => (
                      <span key={a} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/70 text-xs">
                        {a} <button onClick={() => removeAudio(a)} className="text-white/30 hover:text-white"><X size={10} /></button>
                      </span>
                    ))}</div>
                  </div>

                  {/* Quality Badges (Manual Override) */}
                  <div>
                    <label className={labelCls}>Quality Badges</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { key: 'hasHD', label: 'HD' },
                        { key: 'has4KUHD', label: '4K UHD' },
                        { key: 'hasBluray', label: 'Blu-ray' },
                        { key: 'has4KBluray', label: '4K Blu-ray' },
                        { key: 'hasDolbyAtmos', label: 'Dolby Atmos' },
                        { key: 'hasDTSHDMA', label: 'DTS-HD MA' },
                        { key: 'hasDolbyVision', label: 'Dolby Vision' },
                        { key: 'hasDolbyAtmosTrueHD', label: 'Dolby Atmos TrueHD' },
                        { key: 'has60FPS', label: '60FPS' },
                        { key: 'hasIMAX', label: 'IMAX' },
                        { key: 'hasHDR', label: 'HDR' },
                      ].map(badge => (
                        <label key={badge.key} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.badges?.[badge.key] || false}
                            onChange={e => setForm(f => ({
                              ...f,
                              badges: { ...f.badges, [badge.key]: e.target.checked }
                            }))}
                            className="w-4 h-4 rounded border border-white/30 bg-white/10 cursor-pointer"
                          />
                          <span className="text-white/70 text-sm">{badge.label}</span>
                        </label>
                      ))}
                    </div>
                    <p className="text-white/30 text-xs mt-2">If empty, badges auto-detect from formats/audio</p>
                  </div>

                  {/* Formats */}
                  <div>
                    <label className={labelCls}>Formats</label>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <input value={formatName} onChange={e => setFormatName(e.target.value)} className={`${inputCls} flex-1 min-w-[140px]`} placeholder="Format name, e.g. UHD 2160p ISO" />
                      <select value={formatQuality} onChange={e => setFormatQuality(e.target.value)} className={`${inputCls} w-32`}>
                        <option value="4K">4K</option>
                        <option value="2160p">2160p</option>
                        <option value="1080p">1080p</option>
                        <option value="720p">720p</option>
                        <option value="3D">3D</option>
                        <option value="IMAX">IMAX</option>
                        <option value="Dolby Vision">Dolby Vision</option>
                        <option value="HDR10+">HDR10+</option>
                        <option value="Open Matte">Open Matte</option>
                      </select>
                      <select value={formatType} onChange={e => setFormatType(e.target.value)} className={`${inputCls} w-28`}>
                        <option value="ISO">ISO</option>
                        <option value="REMUX">REMUX</option>
                        <option value="WEB-DL">WEB-DL</option>
                        <option value="Blu-ray">Blu-ray</option>
                        <option value="BluRay">BluRay</option>
                      </select>
                      <button onClick={addFormat} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Add</button>
                    </div>
                    <div className="space-y-1">{form.formats.map((f, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2 text-xs">
                        <span className="text-white/70">{f.name} · <span className="text-white/40">{f.quality} · {f.type}</span></span>
                        <button onClick={() => removeFormat(i)} className="text-white/30 hover:text-blue-400"><X size={12} /></button>
                      </div>
                    ))}</div>
                  </div>

                  {/* Download Links */}
                  <div>
                    <label className={labelCls}>Download Links</label>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <input value={dlinkType} onChange={e => setDlinkType(e.target.value)} className={`${inputCls} w-24`} placeholder="ISO" />
                      <input value={dlinkUrl} onChange={e => setDlinkUrl(e.target.value)} className={`${inputCls} flex-1 min-w-[200px]`} placeholder="https://drive.google.com/..." />
                      <button onClick={addDlink} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Add</button>
                    </div>
                    <div className="space-y-1">{Object.entries(form.downloadLinks || {}).map(([key, url]) => (
                      <div key={key} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2 text-xs">
                        <span className="text-white/70 truncate"><span className="text-white/40 font-medium">{key}:</span> {url}</span>
                        <button onClick={() => removeDlink(key)} className="text-white/30 hover:text-blue-400 ml-2 flex-shrink-0"><X size={12} /></button>
                      </div>
                    ))}</div>
                  </div>

                  {/* Toggles */}
                  <div>
                    <label className={labelCls}>Visibility</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { key: 'isTrending', label: 'Trending' },
                        { key: 'isLatest', label: 'Latest' },
                        { key: 'isBluray', label: 'Blu-ray Collection' },
                        { key: 'isWebdl', label: 'WEB-DL' },
                        { key: 'is60FPS', label: '60FPS' },
                      ].map(item => (
                        <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={form[item.key] || false} onChange={e => setForm(f => ({ ...f, [item.key]: e.target.checked }))}
                            className="w-4 h-4 rounded border border-white/30 bg-white/10 cursor-pointer" />
                          <span className="text-white/70 text-sm">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-white/10">
                  <button onClick={handleSave} disabled={saving} className={`${btnCls} bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 flex-1 justify-center disabled:opacity-50`}>
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {isNew ? 'Add Movie' : 'Save Changes'}
                  </button>
                  <button onClick={closeForm} className={`${btnCls} bg-white/10 text-white/60 hover:text-white`}>Cancel</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default AdminPage
