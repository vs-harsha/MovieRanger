import moviesData from '../data/movies.json'

const STORAGE_KEY = 'movieranger_movies'
const WATCHLIST_KEY = 'movieranger_watchlist'

// Load movies: prefer localStorage over static import.
// localStorage is kept in sync by fetchMoviesFromAPI().
const loadMovies = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const localMovies = JSON.parse(stored)
      if (Array.isArray(localMovies) && localMovies.length > 0) {
        return localMovies
      }
    }
  } catch (e) { /* ignore */ }
  return moviesData
}

// Fetch fresh movie data from the API server and sync to localStorage.
// Call this on page load so badge / metadata changes from admin are always reflected.
// Falls back to the static import if the API server is unavailable.
export const fetchMoviesFromAPI = async () => {
  try {
    const res = await fetch('/api/movies')
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        saveMovies(data)
        return data
      }
    }
  } catch (e) { /* API server not running — fall back silently */ }
  return loadMovies()
}

export const getMovies = () => loadMovies()

export const saveMovies = (movies) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies))
}

export const addMovie = (movie) => {
  const movies = loadMovies()
  const maxId = movies.reduce((max, m) => Math.max(max, m.id), 0)
  movie.id = maxId + 1
  movies.push(movie)
  saveMovies(movies)
  return movie
}

export const updateMovie = (id, updatedMovie) => {
  const movies = loadMovies()
  const idx = movies.findIndex(m => m.id === parseInt(id))
  if (idx !== -1) {
    movies[idx] = { ...movies[idx], ...updatedMovie, id: parseInt(id) }
    saveMovies(movies)
    return movies[idx]
  }
  return null
}

export const deleteMovie = (id) => {
  const movies = loadMovies()
  const filtered = movies.filter(m => m.id !== parseInt(id))
  saveMovies(filtered)
  return filtered
}

export const resetMovies = () => {
  localStorage.removeItem(STORAGE_KEY)
}

export const getTrendingMovies = () => loadMovies().filter(movie => movie.isTrending)

export const getLatestReleases = () => loadMovies().filter(movie => movie.isLatest).sort((a, b) => b.year - a.year)

export const getBlurayCollection = () => loadMovies().filter(movie => movie.isBluray)

export const getWebdlCollection = () => loadMovies().filter(movie => movie.isWebdl)

export const getMovieById = (id) => loadMovies().find(movie => movie.id === parseInt(id))

export const searchMovies = (query) => {
  const movies = loadMovies()
  if (!query.trim()) return movies
  const lowerQuery = query.toLowerCase()
  return movies.filter(movie =>
    movie.title.toLowerCase().includes(lowerQuery) ||
    movie.genre.some(g => g.toLowerCase().includes(lowerQuery)) ||
    movie.description.toLowerCase().includes(lowerQuery)
  )
}

export const filterByLanguage = (movies, language) => {
  if (!language) return movies
  return movies.filter(movie => movie.languages.includes(language))
}

export const filterByQuality = (movies, quality) => {
  if (!quality) return movies
  return movies.filter(movie => movie.formats.some(format => format.quality === quality))
}

export const filterByFormat = (movies, format) => {
  if (!format) return movies
  return movies.filter(movie => movie.formats.some(f => f.type === format))
}

export const filterBy60FPS = (movies) => {
  return movies.filter(movie => movie.is60FPS === true)
}

export const filterByGenre = (movies, genre) => {
  if (!genre) return movies
  return movies.filter(movie => (movie.genre || []).some(g => g.toLowerCase() === genre.toLowerCase()))
}

export const filterByYear = (movies, year) => {
  if (!year) return movies
  return movies.filter(movie => String(movie.year) === String(year))
}

// ─── Watchlist (localStorage) ─────────────────────────────────────────────────

export const getWatchlist = () => {
  try {
    const stored = localStorage.getItem(WATCHLIST_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (e) { return [] }
}

export const addToWatchlist = (movieId) => {
  const list = getWatchlist()
  const id = parseInt(movieId)
  if (!list.includes(id)) {
    list.push(id)
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list))
  }
}

export const removeFromWatchlist = (movieId) => {
  const list = getWatchlist()
  const id = parseInt(movieId)
  const updated = list.filter(item => item !== id)
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated))
}

export const isInWatchlist = (movieId) => {
  return getWatchlist().includes(parseInt(movieId))
}

export const getWatchlistMovies = () => {
  const ids = getWatchlist()
  const movies = loadMovies()
  return ids.map(id => movies.find(m => m.id === id)).filter(Boolean)
}
