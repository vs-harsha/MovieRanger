import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BookmarkX, Star, Play, ArrowLeft } from 'lucide-react'
import Navbar from '../components/Navbar'
import { getWatchlistMovies, removeFromWatchlist } from '../utils/movieUtils'
import { motion, AnimatePresence } from 'framer-motion'

const WatchlistPage = () => {
  const [movies, setMovies] = useState([])

  const load = () => setMovies(getWatchlistMovies())

  useEffect(() => { load() }, [])

  const handleRemove = (id) => {
    removeFromWatchlist(id)
    load()
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-blue-200 to-blue-100 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">

          {/* Header */}
          <div className="mb-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm font-medium mb-4 transition"
            >
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                <Bookmark size={24} className="text-white fill-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                  My Watchlist
                </h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  {movies.length} {movies.length === 1 ? 'movie' : 'movies'} saved
                </p>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {movies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <Bookmark size={36} className="text-blue-300" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">No Movies Saved Yet</h2>
              <p className="text-gray-500 max-w-sm mb-8">
                Browse our collection and click the bookmark icon on any movie to add it to your watchlist.
              </p>
              <Link
                to="/"
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition shadow-md hover:shadow-blue-300/50"
              >
                Browse Movies
              </Link>
            </div>
          ) : (
            <AnimatePresence>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {movies.map((movie) => (
                  <motion.div
                    key={movie.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.25 }}
                    className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-blue-200/60 border border-blue-50 transition-all duration-300 hover:-translate-y-1 flex flex-col"
                  >
                    {/* Remove button */}
                    <button
                      onClick={() => handleRemove(movie.id)}
                      title="Remove from watchlist"
                      className="absolute top-2 right-2 z-10 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                    >
                      <BookmarkX size={14} />
                    </button>

                    {/* Poster */}
                    <Link to={`/movie/${movie.id}`} className="block">
                      <div className="relative aspect-[2/3] overflow-hidden bg-blue-100">
                        <img
                          src={movie.poster}
                          alt={movie.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                          loading="lazy"
                        />
                        {/* Play overlay */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition duration-300 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition duration-300 bg-white/90 rounded-full p-3 shadow-lg">
                            <Play size={18} fill="black" className="text-black" />
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="p-3 flex flex-col flex-1">
                      <Link to={`/movie/${movie.id}`}>
                        <h3 className="text-gray-900 font-semibold text-xs sm:text-sm line-clamp-2 hover:text-blue-600 transition">
                          {movie.title}
                        </h3>
                      </Link>
                      <p className="text-gray-400 text-xs mt-1">{movie.year}</p>

                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star size={11} className="fill-yellow-400 text-yellow-400" />
                          <span className="text-xs text-gray-600 font-medium">{movie.rating}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {movie.formats?.length || 0} formats
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 text-white/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p>&copy; 2024 MovieRanger. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}

export default WatchlistPage
