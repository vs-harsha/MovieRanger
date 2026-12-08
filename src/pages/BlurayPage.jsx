import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import MovieCard from '../components/MovieCard'
import SkeletonLoader from '../components/SkeletonLoader'
import { getBlurayCollection } from '../utils/movieUtils'

const BlurayPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [allBlurayMovies, setAllBlurayMovies] = useState([])
  const [filteredMovies, setFilteredMovies] = useState([])
  const [selectedFilter, setSelectedFilter] = useState(searchParams.get('quality') || 'all')

  // Sync filter when URL searchParams change (e.g. navigating from navbar dropdown)
  useEffect(() => {
    const q = searchParams.get('quality') || 'all'
    setSelectedFilter(q)
  }, [searchParams])

  useEffect(() => {
    const timer = setTimeout(() => {
      setAllBlurayMovies(getBlurayCollection())
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let filtered = allBlurayMovies
    if (selectedFilter === 'iso') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.type === 'ISO'))
    } else if (selectedFilter === 'remux') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.type === 'REMUX'))
    } else if (selectedFilter === 'webdl') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.type === 'WEB-DL'))
    } else if (selectedFilter === '60fps') {
      filtered = allBlurayMovies.filter(movie => movie.is60FPS === true || movie.badges?.has60FPS)
    } else if (selectedFilter === '3d') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.quality.includes('3D')))
    } else if (selectedFilter === 'dv') {
      filtered = allBlurayMovies.filter(movie => movie.badges?.hasDolbyVision || movie.formats.some(f => f.quality.includes('Vision')))
    } else if (selectedFilter === 'hdr') {
      filtered = allBlurayMovies.filter(movie => movie.badges?.hasHDR || movie.formats.some(f => f.quality.includes('HDR')))
    } else if (selectedFilter === 'hdr10plus') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.quality.includes('HDR10')))
    } else if (selectedFilter === 'imax') {
      filtered = allBlurayMovies.filter(movie => movie.badges?.hasIMAX || movie.formats.some(f => f.quality.includes('IMAX')))
    } else if (selectedFilter === 'openmatte') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.quality.includes('Matte')))
    } else if (selectedFilter === '2160p') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.quality.includes('2160') || f.quality.includes('4K')))
    } else if (selectedFilter === '1080p') {
      filtered = allBlurayMovies.filter(movie => movie.formats.some(f => f.quality.includes('1080')))
    }
    setFilteredMovies(filtered)
  }, [allBlurayMovies, selectedFilter])

  const handleFilterChange = (filter) => {
    setSelectedFilter(filter)
    setSearchParams(filter === 'all' ? {} : { quality: filter })
  }

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'iso', label: 'ISO' },
    { key: 'remux', label: 'REMUX' },
    { key: 'webdl', label: 'WEB-DL' },
    { key: '60fps', label: '60FPS' },
    { key: '3d', label: '3D' },
    { key: 'dv', label: 'Dolby Vision' },
    { key: 'hdr', label: 'HDR' },
    { key: 'hdr10plus', label: 'HDR10Plus' },
    { key: 'imax', label: 'IMAX' },
    { key: 'openmatte', label: 'Open Matte' },
    { key: '2160p', label: '2160p' },
    { key: '1080p', label: '1080p' },
  ]

  return (
    <>
      <Navbar />
      <main className="bg-gradient-to-br from-blue-200 to-blue-100 min-h-screen pb-20">
        <div className="pt-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-2">
              Blu-ray Collection
            </h1>
            <p className="text-gray-600 text-lg">Premium Blu-ray ISO & REMUX formats</p>
          </div>

          {/* Filter Buttons */}
          <div className="mb-10 flex flex-wrap gap-3">
            {filters.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => handleFilterChange(key)}
                className={`px-5 py-2.5 rounded-full font-medium text-sm transition border ${
                  selectedFilter === key
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mb-8 text-gray-500 text-sm font-medium">
            {filteredMovies.length} {filteredMovies.length === 1 ? 'movie' : 'movies'} found
          </div>

          {isLoading ? (
            <SkeletonLoader />
          ) : filteredMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 animate-fade-in">
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">🎬</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">No Movies Found</h2>
              <p className="text-gray-500 text-center max-w-md">
                No Blu-ray movies available in this category. Try a different filter.
              </p>
              <button
                onClick={() => handleFilterChange('all')}
                className="mt-6 px-6 py-2.5 bg-blue-600 text-white rounded-full font-semibold text-sm hover:bg-blue-700 transition"
              >
                Show All Movies
              </button>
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

export default BlurayPage
