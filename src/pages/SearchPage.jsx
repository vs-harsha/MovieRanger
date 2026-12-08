import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import MovieCard from '../components/MovieCard'
import SkeletonLoader from '../components/SkeletonLoader'
import { searchMovies, filterByLanguage, filterByQuality, filterByFormat, filterBy60FPS, filterByGenre, filterByYear, getMovies } from '../utils/movieUtils'

const SearchPage = () => {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [isLoading, setIsLoading] = useState(true)
  const [results, setResults] = useState([])
  const [filteredResults, setFilteredResults] = useState([])
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [selectedQuality, setSelectedQuality] = useState('')
  const [selectedFormat, setSelectedFormat] = useState('')
  const [selected60FPS, setSelected60FPS] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState('')
  const [selectedYear, setSelectedYear] = useState('')

  // Build genre and year options from available movies
  const allMovies = results.length > 0 ? results : []
  const genres = [...new Set(allMovies.flatMap(m => m.genre || []))].sort()
  const years = [...new Set(allMovies.map(m => m.year))].sort((a, b) => b - a)

  useEffect(() => {
    const timer = setTimeout(() => {
      setResults(searchMovies(query))
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let filtered = results
    if (selectedLanguage) filtered = filterByLanguage(filtered, selectedLanguage)
    if (selectedQuality) filtered = filterByQuality(filtered, selectedQuality)
    if (selectedFormat) filtered = filterByFormat(filtered, selectedFormat)
    if (selected60FPS) filtered = filterBy60FPS(filtered)
    if (selectedGenre) filtered = filtered.filter(m => (m.genre || []).includes(selectedGenre))
    if (selectedYear) filtered = filtered.filter(m => String(m.year) === String(selectedYear))
    setFilteredResults(filtered)
  }, [results, selectedLanguage, selectedQuality, selectedFormat, selected60FPS, selectedGenre, selectedYear])

  return (
    <>
      <Navbar />
      <main className="bg-gradient-to-br from-blue-200 to-blue-100 min-h-screen pb-20">
        <div className="pt-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 tracking-tight">
              {query ? `Results for "${query}"` : 'Search Movies'}
            </h1>
            <p className="text-gray-600 text-lg">
              {filteredResults.length} {filteredResults.length === 1 ? 'result' : 'results'} found
            </p>
          </div>

          {/* Filters */}
          <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-gray-600 font-medium text-xs mb-1.5">Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-800 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">All Languages</option>
                <option value="EN">English</option>
                <option value="HI">Hindi</option>
                <option value="TE">Telugu</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 font-medium text-xs mb-1.5">Quality</label>
              <select
                value={selectedQuality}
                onChange={(e) => setSelectedQuality(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-800 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">All Qualities</option>
                <option value="4K">4K (2160p)</option>
                <option value="1080p">1080p</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 font-medium text-xs mb-1.5">Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-800 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">All Formats</option>
                <option value="ISO">ISO</option>
                <option value="REMUX">REMUX</option>
                <option value="WEB-DL">WEB-DL</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 font-medium text-xs mb-1.5">Genre</label>
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-800 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">All Genres</option>
                {genres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-600 font-medium text-xs mb-1.5">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-gray-800 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">All Years</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setSelected60FPS(!selected60FPS)}
                className={`w-full px-4 py-2 rounded-xl font-semibold text-sm transition border ${
                  selected60FPS
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600'
                }`}
              >
                60 FPS
              </button>
            </div>
          </div>

          {(selectedLanguage || selectedQuality || selectedFormat || selected60FPS || selectedGenre || selectedYear) && (
            <button
              onClick={() => { setSelectedLanguage(''); setSelectedQuality(''); setSelectedFormat(''); setSelected60FPS(false); setSelectedGenre(''); setSelectedYear('') }}
              className="mb-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold transition shadow-sm"
            >
              ✕ Clear Filters
            </button>
          )}

          {isLoading ? (
            <SkeletonLoader />
          ) : filteredResults.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 animate-fade-in">
              {filteredResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">{query ? '🔍' : '🎬'}</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">No Results Found</h2>
              <p className="text-gray-500 text-center max-w-md">
                {query ? `No movies matching "${query}". Try a different search.` : 'Enter a search term to find movies.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-black border-t border-white/10 text-white/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p>&copy; 2024 MovieRanger. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default SearchPage
