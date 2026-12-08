import { useNavigate } from 'react-router-dom'
import { Play, Star, Bookmark } from 'lucide-react'
import { useState, useCallback, useMemo, memo } from 'react'
import { isInWatchlist, addToWatchlist, removeFromWatchlist } from '../utils/movieUtils'

/**
 * MovieCard — fully clickable movie card using useNavigate() + onClick.
 *
 * WHY no <Link> wrapper:
 *   In previous versions, wrapping in <Link> caused the carousel's
 *   onClickCapture to fire in the capture phase ABOVE the <a> element,
 *   which sometimes prevented navigation via stopPropagation.
 *   Using navigate() in an explicit onClick gives us full control and
 *   works reliably with the carousel's drag-suppress logic.
 *
 * WHY no Framer Motion whileHover/whileTap:
 *   Framer Motion's gesture system uses internal pointer event handlers
 *   that compete with the carousel's own onMouseDown handler.
 *   In some edge cases, Framer's whileTap animation intercepts pointer
 *   events and the onClick fires late or not at all.
 *   Pure CSS transitions (transform, opacity) are equally smooth,
 *   are 100% GPU composited, and have zero JS overhead.
 *
 * WHY useNavigate + onClick instead of href:
 *   React Router's navigate() pushes to the history stack properly,
 *   supports prefetching, and works with AnimatePresence transitions.
 *   Browser back/forward both work correctly.
 */
const MovieCard = memo(({ movie, variant = 'default' }) => {
  const navigate = useNavigate()
  const [inWatchlist, setInWatchlist] = useState(() => isInWatchlist(movie.id))

  const goToMovie = useCallback(() => {
    navigate(`/movie/${movie.id}`)
  }, [navigate, movie.id])

  const toggleWatchlist = useCallback((e) => {
    e.stopPropagation()
    if (inWatchlist) {
      removeFromWatchlist(movie.id)
    } else {
      addToWatchlist(movie.id)
    }
    setInWatchlist(prev => !prev)
  }, [inWatchlist, movie.id])

  const formats = useMemo(() => {
    if (variant === 'compact') return null
    return movie.formats.slice(0, 2)
  }, [movie.formats, variant])

  const languages = useMemo(() => movie.languages, [movie.languages])

  const extraFormats = useMemo(() => {
    if (variant === 'compact') return 0
    return Math.max(0, movie.formats.length - 2)
  }, [movie.formats, variant])

  // ─── Compact variant ──────────────────────────────────────────────────────
  if (variant === 'compact') {
    return (
      <div
        onClick={goToMovie}
        className="movie-card group relative overflow-hidden rounded-xl cursor-pointer h-64 sm:h-72"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToMovie() } }}
        aria-label={`View details for ${movie.title}`}
      >
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
        <button
          onClick={toggleWatchlist}
          className={`absolute top-2 left-2 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-opacity duration-200 ${
            inWatchlist ? 'bg-blue-600 text-white' : 'bg-black/50 text-white/80 opacity-0 group-hover:opacity-100'
          }`}
          aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Bookmark size={14} className={inWatchlist ? 'fill-white' : ''} />
        </button>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <h3 className="text-white font-semibold text-sm mb-1 line-clamp-2">{movie.title}</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <Star size={12} className="fill-white/70 text-white/70" />
              <span className="text-xs text-white/60">{movie.rating}</span>
            </div>
            <div className="bg-white text-black rounded-full p-2">
              <Play size={12} fill="black" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── Default variant ──────────────────────────────────────────────────────
  return (
    <div
      onClick={goToMovie}
      className="movie-card group relative bg-gradient-to-br from-blue-200/30 to-blue-400/40 rounded-xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/20 h-full flex flex-col hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)]"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToMovie() } }}
      aria-label={`View details for ${movie.title}`}
    >
      {/* Poster */}
      <div className="relative overflow-hidden aspect-[2/3] bg-gradient-to-br from-blue-200 to-blue-400">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          decoding="async"
          fetchPriority="low"
        />
        {/* Watchlist */}
        <button
          onClick={toggleWatchlist}
          className={`absolute top-2 left-2 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${
            inWatchlist
              ? 'bg-blue-600 text-white'
              : 'bg-black/40 text-white/70 opacity-0 group-hover:opacity-100 hover:bg-blue-600 hover:text-white'
          }`}
          aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Bookmark size={13} className={inWatchlist ? 'fill-white' : ''} />
        </button>
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="bg-white/90 text-black rounded-full p-3 sm:p-4">
            <Play size={18} fill="black" />
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex-1 p-3 sm:p-4 flex flex-col">
        <h3 className="text-gray-900 font-semibold text-xs sm:text-sm mb-1 line-clamp-2">{movie.title}</h3>
        <p className="text-xs text-gray-600 mb-2 sm:mb-3">{movie.year}</p>

        {formats && formats.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {formats.map((format, idx) => (
              <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-700 text-white border border-gray-600">
                {format.quality}
              </span>
            ))}
            {extraFormats > 0 && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-700 text-white">
                +{extraFormats}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-1 mb-2">
          {languages.map((lang, idx) => (
            <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-700 text-white">
              {lang}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-1">
          <div className="flex items-center space-x-1">
            <Star size={11} className="fill-gray-700 text-gray-700" />
            <span className="text-xs text-gray-700">{movie.rating}</span>
          </div>
          <div className="text-[10px] text-gray-600">
            {movie.formats.length} formats
          </div>
        </div>
      </div>
    </div>
  )
})

MovieCard.displayName = 'MovieCard'
export default MovieCard
