import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, ExternalLink, Play, X, Volume2, VolumeX, Bookmark, LogIn } from 'lucide-react'
import Navbar from '../components/Navbar'
import Carousel from '../components/Carousel'
import FormatButton from '../components/FormatButton'
import SkeletonLoader from '../components/SkeletonLoader'
import { getMovieById, getTrendingMovies, fetchMoviesFromAPI, isInWatchlist, addToWatchlist, removeFromWatchlist } from '../utils/movieUtils'
import Reveal from '../components/animations/Reveal'
import { StaggerReveal, StaggerItem } from '../components/animations/StaggerReveal'
import HoverCard from '../components/animations/HoverCard'
import PageTransition from '../components/animations/PageTransition'

const langMap = {
  EN: 'English',
  HI: 'Hindi',
  TE: 'Telugu',
}

const MovieDetailsPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedFormat, setSelectedFormat] = useState(null)
  const [selectedLanguage, setSelectedLanguage] = useState(null)
  const [showFullDesc, setShowFullDesc] = useState(false)
  const [showTrailer, setShowTrailer] = useState(false)
  const [trailerReady, setTrailerReady] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const iframeRef = useRef(null)
  const playerRef = useRef(null)

  // Load YouTube IFrame API once
  useEffect(() => {
    if (window.YT && window.YT.Player) return
    if (window.ytAPILoading) return
    window.ytAPILoading = true
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
  }, [])

  useEffect(() => {
    let cancelled = false
    // Fetch fresh data from API so admin badge changes are reflected
    fetchMoviesFromAPI().then(movies => {
      if (cancelled) return
      // Robust ID match: compare both as integers AND as strings.
      // This handles the case where movie.id is stored as a number in JSON
      // but the URL param `id` is always a string from useParams().
      const numericId = parseInt(id, 10)
      const foundMovie = movies.find(m =>
        m.id === numericId || String(m.id) === id
      ) || null
      setMovie(foundMovie)
      if (foundMovie) {
        setSelectedFormat(foundMovie.formats[0])
        setSelectedLanguage(foundMovie.languages[0])
        setInWatchlist(isInWatchlist(foundMovie.id))
      }
      setIsLoading(false)
    })
    return () => { cancelled = true }
  }, [id])


  // Auto-play trailer as background using YT Player API
  useEffect(() => {
    if (!movie?.trailer || !showTrailer) return

    const createPlayer = () => {
      try {
        if (playerRef.current) {
          try { playerRef.current.destroy() } catch (_) {}
          playerRef.current = null
        }

        if (!window.YT || !window.YT.Player) return false

        playerRef.current = new window.YT.Player('yt-player', {
          videoId: movie.trailer,
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            showinfo: 0,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            loop: 1,
            playlist: movie.trailer,
            enablejsapi: 1,
            vq: 'hd2160',
            origin: window.location.origin,
            playsinline: 1,
            disablekb: 1,
            fs: 0,
          },
          events: {
            onReady: (e) => {
              e.target.mute()
              e.target.playVideo()

              // ── FIX: Remove the native browser tooltip ─────────────────
              // YouTube's IFrame API injects an <iframe> with:
              //   title="YouTube video player" (or the actual video title)
              //   aria-label="YouTube video player"
              // The browser shows the `title` attribute as a native OS
              // tooltip when the user hovers over the element. This cannot
              // be suppressed via playerVars — `showinfo:0` was removed
              // by YouTube in 2018 and modestbranding only hides the logo.
              // Solution: remove the attributes from the DOM element directly.
              const iframe = e.target.getIframe()
              if (iframe) {
                // Remove tooltip-generating attributes
                iframe.removeAttribute('title')
                iframe.removeAttribute('aria-label')
                // Prevent the browser from ever showing a tooltip on this element
                iframe.setAttribute('title', '')

                // Scale iframe to cover the section (object-fit: cover)
                Object.assign(iframe.style, {
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '177.78vh',
                  height: '100vh',
                  minWidth: '100%',
                  minHeight: '56.25vw',
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',  // belt-and-suspenders
                })
              }
            },
            onStateChange: (e) => {
              if (e.data === 1 && !trailerReady) {
                setTrailerReady(true)
              }
            },
            onError: () => {}, // suppress error noise in console
          },
        })
        return true
      } catch (_) {
        return false
      }
    }

    // Attempt to create player, retry until YT API is loaded
    const attemptCreatePlayer = () => {
      if (!window.YT || !window.YT.Player) {
        window.onYouTubeIframeAPIReady = () => createPlayer()
        return
      }
      const created = createPlayer()
      if (!created) setTimeout(attemptCreatePlayer, 500)
    }
    attemptCreatePlayer()

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch (e) {
          console.warn('Error cleaning up player:', e)
        }
        playerRef.current = null
      }
    }
  }, [movie?.trailer, showTrailer])

  // Toggle mute/unmute
  useEffect(() => {
    if (!playerRef.current) return
    try {
      if (isMuted) {
        playerRef.current.mute()
      } else {
        playerRef.current.unMute()
      }
    } catch (e) { /* player not ready */ }
  }, [isMuted])

  // Trigger trailer after delay (gives YT API time to load)
  useEffect(() => {
    if (!movie?.trailer) return
    const trailerTimer = setTimeout(() => setShowTrailer(true), 3000)
    return () => clearTimeout(trailerTimer)
  }, [movie])

  useEffect(() => {
    if (window.location.hash === '#about') return
    window.scrollTo(0, 0)
    setShowFullDesc(false)
    setShowTrailer(false)
    setTrailerReady(false)
    setIsMuted(true)
  }, [id])

  // Scroll to #about if hash is present
  useEffect(() => {
    if (!isLoading && window.location.hash === '#about') {
      setTimeout(() => {
        const el = document.getElementById('about')
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 300)
    }
  }, [isLoading])

  if (isLoading) {
    return (<><Navbar /><SkeletonLoader variant="detail" /></>)
  }

  if (!movie) {
    return (
      <><Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Movie Not Found</h1>
            <Link to="/" className="bg-white hover:bg-white/90 text-black px-6 py-2 rounded-full font-semibold transition">
              Back to Home
            </Link>
          </div>
        </div>
      </>
    )
  }

  const similarMovies = getTrendingMovies().filter(m => m.id !== movie.id).slice(0, 6)

  const has4K = movie.formats.some(f => f.quality === '4K' || f.quality === '2160p' || f.quality === '21600p')
  const has1080p = movie.formats.some(f => f.quality === '1080p')
  const hasDolbyVision = movie.audio.includes('Dolby Vision')
  const hasDolbyAtmos = movie.audio.includes('Dolby Atmos')
  const hasDTSHD = movie.audio.includes('DTS-HD MA')
  const hasTrueHD = movie.audio.includes('TrueHD')
  const has51 = movie.audio.includes('5.1 Audio')

  // Get unique quality badges - use manual override if available, otherwise auto-detect
  const getUniqueBadges = () => {
    const badges = []
    const badgeImageMap = {
      'HD': 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M10.875%2012.85h2v1.6c0%200.1805%200.05935%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-4.9c0%20-0.1805%20-0.05935%20-0.32985%20-0.178%20-0.448%20-0.1185%20-0.118%20-0.2685%20-0.177%20-0.45%20-0.177%20-0.18135%200%20-0.33035%200.059%20-0.447%200.177%20-0.11665%200.11815%20-0.175%200.2675%20-0.175%200.448v2.05h-2v-2.05c0%20-0.1805%20-0.05935%20-0.32985%20-0.178%20-0.448%20-0.1185%20-0.118%20-0.2685%20-0.177%20-0.45%20-0.177%20-0.18135%200%20-0.33035%200.059%20-0.447%200.177%20-0.11665%200.11815%20-0.175%200.2675%20-0.175%200.448v4.9c0%200.1805%200.05935%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-1.6Zm4.875%202.225H18.5c0.3125%200%200.57815%20-0.1094%200.797%20-0.32825%200.21865%20-0.21865%200.328%20-0.48425%200.328%20-0.79675v-3.9c0%20-0.3125%20-0.10935%20-0.57815%20-0.328%20-0.797%20-0.21885%20-0.21865%20-0.4845%20-0.328%20-0.797%20-0.328h-2.75c-0.1805%200%20-0.32985%200.059%20-0.448%200.177%20-0.118%200.11815%20-0.177%200.2675%20-0.177%200.448v4.9c0%200.1805%200.059%200.32985%200.177%200.448%200.11815%200.118%200.2675%200.177%200.448%200.177Zm0.625%20-1.25v-3.65h2v3.65h-2Zm-10.75%20-0.975H7.5c0.1805%200%200.32985%20-0.05935%200.448%20-0.178%200.118%20-0.1185%200.177%20-0.2685%200.177%20-0.45%200%20-0.18135%20-0.059%20-0.33035%20-0.177%20-0.447%20-0.11815%20-0.11665%20-0.2675%20-0.175%20-0.448%20-0.175h-1.875v-1.425H8c0.1805%200%200.32985%20-0.05935%200.448%20-0.178%200.118%20-0.1185%200.177%20-0.2685%200.177%20-0.45%200%20-0.18135%20-0.059%20-0.33035%20-0.177%20-0.447%20-0.11815%20-0.11665%20-0.2675%20-0.175%20-0.448%20-0.175h-3c-0.1805%200%20-0.329835%200.059%20-0.448%200.177%20-0.118%200.11815%20-0.177%200.2675%20-0.177%200.448v4.9c0%200.1805%200.059335%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-1.6ZM2.5%2020c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05C1.75%204.15%202.1%204%202.5%204h19c0.4125%200%200.76565%200.15%201.0595%200.45%200.29365%200.3%200.4405%200.65%200.4405%201.05v13c0%200.4%20-0.14685%200.75%20-0.4405%201.05%20-0.29385%200.3%20-0.647%200.45%20-1.0595%200.45H2.5Zm0%20-1.5h19V5.5H2.5v13Z%22%2F%3E%3C%2Fsvg%3E',
      '4K UHD': 'data:image/svg+xml;charset=utf-8;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScyNicgaGVpZ2h0PScxNScgdmlld0JveD0nMCAwIDI2IDE1Jz48cGF0aCBmaWxsPScjZWJlYmY1JyBmaWxsLXJ1bGU9J2V2ZW5vZGQnIGQ9J00yLjczNyAwaDIwLjUyOEEyLjczIDIuNzMgMCAwIDEgMjYgMi43Mjd2OS41NDVBMi43MyAyLjczIDAgMCAxIDIzLjI2NSAxNUgyLjczN0EyLjczIDIuNzMgMCAwIDEgMCAxMi4yNzJWMi43MjdBMi43MyAyLjczIDAgMCAxIDIuNzM3IDBtNy4wNzggMTEuNkgxMS41di0xLjVoMS4xVjguNjgxaC0xLjF2LTUuNTNIOWE1NiA1NiAwIDAgMC0zLjM5IDUuNDQyVjEwLjFoNC4yMDV6TTcuMTYyIDguNjg2QTQwIDQwIDAgMCAxIDkuODE1IDQuNGguMDM1djQuMzMzSDcuMTYyem04LjI3MyAyLjkxNFY5LjAybC43OTEtLjk0OSAyLjUwNyAzLjUyOWgyLjExNEwxNy41IDYuOWwzLjEzLTMuNzQ5aC0xLjk2OGwtMy4xNzQgMy44NTRoLS4wNTNWMy4xNTFoLTEuNzY5VjExLjZ6Jy8+PC9zdmc+',
      'Blu-ray': 'https://us.blu-raydisc.com/wp-content/themes/blu-ray-wordpress-theme-demo/images/logos/blu-ray_HD.svg',
      '4K Blu-ray': 'https://us.blu-raydisc.com/wp-content/themes/blu-ray-wordpress-theme-demo/images/logos/blu-ray_UHD.svg',
      '60FPS': 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M9.275%2014H5.7c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05%200.3%20-0.3%200.65%20-0.45%201.05%20-0.45h5.075v1.5H5.7v2.75h3.575c0.4%200%200.75%200.15%201.05%200.45%200.3%200.3%200.45%200.65%200.45%201.05V12.5c0%200.4%20-0.15%200.75%20-0.45%201.05%20-0.3%200.3%20-0.65%200.45%20-1.05%200.45Zm-3.575%20-4.25V12.5h3.575v-2.75H5.7ZM18.35%2014h-3.575c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05%200.3%20-0.3%200.65%20-0.45%201.05%20-0.45h3.575c0.4%200%200.75%200.15%201.05%200.45%200.3%200.3%200.45%200.65%200.45%201.05v7c0%200.4%20-0.15%200.75%20-0.45%201.05%20-0.3%200.3%20-0.65%200.45%20-1.05%200.45Zm0%20-1.5V5.5h-3.575v7h3.575ZM3%2022v-4.7h1.5V22H3Zm3%200v-4.7h1.5V22h-1.5Zm3%200v-4.7h1.5V22h-1.5Zm3%200v-4.7h9V22H12Z%22%20stroke-width%3D%220.5%22%2F%3E%3C%2Fsvg%3E',
      'Dolby Atmos': 'data:image/svg+xml;charset=utf-8;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc1MicgaGVpZ2h0PScyMicgdmlld0JveD0nMCAwIDUyIDIyJz48cGF0aCBmaWxsPScjZWJlYmY1JyBkPSdtMTIuMTE0IDE0Ljg3IDMuMDE0IDcuMDg1aC0xLjQyM2wtLjY1My0xLjYySDEwLjAybC0uNjMyIDEuNjJINy45OTNsMy4wNDQtNy4wODR6bTguMzg2IDB2MS4xMDFoLTIuMTQ0djUuOTg0SDE3LjExdi01Ljk4NGgtMi4xNDR2LTEuMXptMy41IDAgMS44MTggNS4wMzRoLjAzbDEuNzk4LTUuMDMzaDEuOTU2djcuMDg0aC0xLjIzNXYtNS42OTNoLS4wMmwtMi4xMjQgNS42OTNoLS44N2wtMi4wOTQtNS42OTNoLS4wMnY1LjY5M2gtMS4xODZ2LTcuMDg0em0xMC42NTIgMHEuNzggMCAxLjQzOC4yNDguNjU4LjI0NyAxLjEzOC43MDV0Ljc0OCAxLjExcS4yNjcuNjUxLjI2OCAxLjQ2IDAgLjc5Mi0uMjY4IDEuNDQ0YTMuMyAzLjMgMCAwIDEtLjc0OCAxLjEyM3EtLjQ4LjQ3MS0xLjEzOC43MzNhMy45IDMuOSAwIDAgMS0xLjQzOC4yNjJxLS43NzIgMC0xLjQyNS0uMjYyYTMuMzUgMy4zNSAwIDAgMS0xLjEyOC0uNzMzIDMuNCAzLjQgMCAwIDEtLjc0My0xLjEyMyAzLjggMy44IDAgMCAxLS4yNjgtMS40NDNxMC0uODEuMjY4LTEuNDYyYTMuMiAzLjIgMCAwIDEgLjc0My0xLjExIDMuMyAzLjMgMCAwIDEg1LjEyOC0uNzA0IDQgMCAwIDEgMS40MjUtLjI0N3ptNy4zNTkuMDEycS41MDYgMCAxLjAyNi4xOHQuOTA1LjU0MWwtLjc2OS44NTRhMS40NCAxLjQ0IDAgMCAwLS41My0uNDEyIDEuNTcgMS41NyAwIDAgMC0xLjEwMS0uMTE0IDEuMyAxLjMgMCAwIDAtLjM3NS4xNjEuOS45IDAgMCAwLS4yNzcuMjg1LjguOCAwIDAgMC0u1MDcuNDIyLjc2Ljc2IDAgMCAwIC4wOTMuMzkuOS45IDAgMCAwIC4yNTguMjc1cS4xNjUuMTEzLjM5OC4yLjIzNS4wODQuNTE2LjE3LjMxOS4xMDUuNjYuMjM3LjM0My4xMzMuNjMuMzUyLjI4NS4yMTguNDY4LjU1dC4xODMuODI2cTAgLjU0MS0uMTk3Ljk0NGExLjk0IDEuOTQgMCAwIDEtLjUyNS42NyAyLjMgMi4zIDAgMCAxLS43NjkuMzk5IDMuMiAzLjIgMCAwIDEtLjkyOC4xMzIgMy40IDMuNCAwIDAgMS0xLjI2NS0uMjQycS0uNjE5LS4yNDEtMS4wMTMtLjcxN2wuODQ0LS43OTdhMS43IDEuNyAwIDAgMCAuNjUxLjU0MXEuNDA4LjIuODAyLjIuMjA2IDAgLjQyMi0uMDUzLjIxNS0uMDUxLjM4OS0uMTc1YTEgMSAwIDAgMCAuMjgtLjMwOS45LjkgMCAwIDAgLjEwOS0uNDYuNzYuNzYgMCAwIDAtLjEyMi0uNDQyIDEuMSAxLjEgMCAwIDAtLjMyOC0uMzAzcS0uMjA2LS4xMjktLjQ4OC0uMjIzbC0uNTktLjJxLS4zLS4wOTQtLjYtLjIyOC0uMy0uMTMyLS41NC0uMzVhMS43IDEuNyAwIDAgMS0uMzg4LS41MzdxLS4xNS0uMzE4LS4xNS0uNzkzIDAtLjUxMy4yMS0uODgzLjIxMi0uMzY5LjU1NC0uNjEyLjM0Mi0uMjQyLjc3OC0uMzYuNDM1LS4xMi44ODYtLjEyem0tNy4zNSAxLjE0YTIuMDggMi4wOCAwIDAgMC0xLjU5Mi42ODcgMi4zIDIuMyAwIDAgMC0uNDQ3Ljc1MSAyLjcgMi43IDAgMCAwLS4xNTkuOTM0cTAgLjUyMi4xNTkuOTU3LjE1OC40MzUuNDUyLjc1Ni4yOTQuMzIuNjk2LjVjLjQwMi4xOC41NjYuMTc4Ljg5MS4xNzhxLjQ4OSAwIC44OTYtLjE3OWEyLjEgMi4xIDAgMCAwIC43LS40OTlxLjI5NC0uMzIxLjQ1My0uNzU2LjE1OC0uNDM1LjE1OC0uOTU3YTIuNyAyLjcgMCAwIDAtLjE1OC0uOTM0IDIuMyAyLjMgMCAwIDAtLjQ0OC0uNzUgMi4xIDIuMSAwIDAgMC0uNjk2LS41MDUgMi4yIDIuMiAwIDAgMC0uOTA1LS4xODNtLTIzLjEyLjM1LTEuMDk3IDIuODgyaDIuMTc0ek00Ni4zMjUgMy4xNWwxLjk5MyA0LjUzNyAxLjk5My00LjUzN2gxLjY3MWwtMy45NjIgOC45NjZhMS45NzMgMS45NzMgMiAwIDEtMi42MTIgMS4wMTdsLS41My0uMjRoLS4wMDNsLjE5LS40MzIuNDI3LS45NzIuMjIuMWEuODEzLjgxMyAwIDAgMCAxLjA3Ny0uNDJsLjAwNC0uMDEuNjEzLTEuNDAyLjAyLS4wNDQuMDU2LS4xMjUtMi44MjgtNi40Mzh6TTM2LjM5Mi4wMDJ2MTAuMjNoLTEuNTNWLjAwMnptMi44MTggMHYzLjc4NGEzLjQ1IDMuNDUgMCAwIDEgMi0uNjM4YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NHMtMS41NjggMy41NDItMy40OTYgMy41NDJhMy40NS 3LjQ1IDAgMCAxLTItLjYzOXYuNjRoLTEuNTMyVi4wMDJ6bS04LjgzNCAzLjE0NmMxLjkyOCAwIDMuNDk2IDEuNzg4IDMuNDk2IDMuNTRzLTEuNTY4IDMuNTQxLTMuNDk2IDMuNTQxYy0xLjkyOSAwLTMuNDk3LTEuNTg4LTMuNDk3LTMuNTRzMS41NjgtMy41NDEgMy40OTctMy41NDFNMS40ODkgMGMyLjc4IDAgNS4wNDUgMi4yOTUgNS4wNDUgNS4xMXMtMi4yNjYgNS4xMS01LjA0NSA1LjExSDBWMHptMTIuODY3IDB2MTAuMjJoLTEuNDg4Yy0yLjc4IDAtNS4wNDYtMi4yOTUtNS4wNDYtNS4xMVMxMC44ODggMCAxMi44NjggMHptNi43IDBjMi43ODMgMCA1LjA0NyAyLjI5MiA1LjA0NyA1LjExcy0yLjI2NCA1LjExLTUuMDQ2IDUuMTFoLTMuNjQ1VjB6bTkuMzIgNC41NGMtMS4xNTcgMC0yLjEwOS45NS0yLjEwOSAyLjEzNSAwIDEuMTcyLjkzOSAyLjEzNSAyLjEwOSAyLjEzNSAxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcxLS45NTEtMi4xMzUtMi4xMDgtMi4xMzVtMTAuODM0IDBjLS45MjcgMC0xLjcyLjYxLTIsMS40NjJhMi4xNSAyLjE1IDAgMCAwIDAgMS4zNDYgMi4xMSAyLjExIDAgMCAwIDIgMS40NjNjMS4xNTcgMCAyLjEwOC0uOTUgMi4xMDgtMi4xMzUgMC0xLjE3Mi0uOTUxLTIuMTM1LTIuMTA4LTIuMTM1ek0yMS4wNTcgMS41NWgtMi4xMTV2Ny4xMmgyLjExNWMxLjkzNyAwIDMuNTE2LTEuNTk5IDMuNTE2LTMuNTZzLTEuNTgtMy41Ni0zLjUxNi0zLjU2Lz48L3N2Zz4=',
      'DTS-HD MA': 'data:image/svg+xml,%3Csvg%20fill%3D%22%23ffffff%22%20height%3D%2224%22%20width%3D%2224%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EDTS%3C%2Ftitle%3E%3Cpath%20d%3D%22m23.556%2014.346-1.194-1.173a.841.841%200%200%201%20.604-1.445h.59a.346.346%200%200%200%20.349-.343v-.636H18.97a1.492%201.492%200%200%200-1.507%201.477v.003c0%20.396.16.775.444%201.05l1.201%201.18a.841.841%200%200%201-.604%201.446h-1.849a1.306%201.306%200%200%201-1.317-1.294v-2.876h1.135a.346.346%200%200%200%20.35-.343v-.636h-1.485V7.587l-3.866%201.66v1.494h-1.87V7.123h-2.87a.986.986%200%200%200-.997.98v2.638H3.67C1.514%2010.741%200%2011.893%200%2013.81c0%201.71%201.776%203.068%203.676%203.068h4.615a1.306%201.306%200%200%200%201.318-1.294v-3.855h1.863v2.503c0%201.423.874%202.646%202.65%202.646h8.371A1.492%201.492%200%200%200%2024%2015.4v-.003a1.444%201.444%200%200%200-.444-1.051zM5.729%2015.683a.217.217%200%200%201-.219.214h-.13c-1.34%200-1.835-.908-1.85-2.088.015-1.216.525-2.088%201.85-2.088h.349v3.962z%22%2F%3E%3C%2Fsvg%3E',
      'Dolby Vision': '/badges/Dolby Vision.png',
      'Dolby Atmos TrueHD': '/badges/4k-bluray.png',
      'IMAX': 'https://cdn.brandfetch.io/idXWH9W0Z6/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1774785917088',
      'HDR': 'https://upload.wikimedia.org/wikipedia/commons/7/7c/HDR10%2B_Logo.svg',
    }

    const badgeLinks = {
      'Dolby Atmos': 'https://www.dolby.com/technologies/dolby-atmos/',
    }

    // Check if manual badges are set
    const hasManualBadges = movie.badges && Object.values(movie.badges).some(v => v === true)

    if (hasManualBadges) {
      // Use manual badges
      if (movie.badges?.hasHD) badges.push({ label: 'HD', image: badgeImageMap['HD'], link: badgeLinks['HD'] })
      if (movie.badges?.has4KUHD) badges.push({ label: '4K UHD', image: badgeImageMap['4K UHD'], link: badgeLinks['4K UHD'] })
      if (movie.badges?.hasBluray) badges.push({ label: 'Blu-ray', image: badgeImageMap['Blu-ray'], link: badgeLinks['Blu-ray'] })
      if (movie.badges?.has4KBluray) badges.push({ label: '4K Blu-ray', image: badgeImageMap['4K Blu-ray'], link: badgeLinks['4K Blu-ray'] })
      if (movie.badges?.has60FPS) badges.push({ label: '60FPS', image: badgeImageMap['60FPS'], link: badgeLinks['60FPS'] })
      if (movie.badges?.hasDolbyAtmos) badges.push({ label: 'Dolby Atmos', image: badgeImageMap['Dolby Atmos'], link: badgeLinks['Dolby Atmos'] })
      if (movie.badges?.hasDTSHDMA) badges.push({ label: 'DTS-HD MA', image: badgeImageMap['DTS-HD MA'], link: badgeLinks['DTS-HD MA'] })
      if (movie.badges?.hasDolbyVision) badges.push({ label: 'Dolby Vision', image: badgeImageMap['Dolby Vision'], link: badgeLinks['Dolby Vision'] })
      if (movie.badges?.hasDolbyAtmosTrueHD) badges.push({ label: 'Dolby Atmos TrueHD', image: badgeImageMap['Dolby Atmos TrueHD'], link: badgeLinks['Dolby Atmos TrueHD'] })
      if (movie.badges?.hasIMAX) badges.push({ label: 'IMAX', image: badgeImageMap['IMAX'], link: badgeLinks['IMAX'] })
      if (movie.badges?.hasHDR) badges.push({ label: 'HDR', image: badgeImageMap['HDR'], link: badgeLinks['HDR'] })
    } else {
      // Auto-detect from formats and audio
      if (movie.formats && movie.formats.some(f => f.quality === '4K' || f.quality === '2160p')) {
        badges.push({ label: '4K UHD', image: badgeImageMap['4K UHD'], link: badgeLinks['4K UHD'] })
      } else if (movie.formats && movie.formats.some(f => f.quality === '1080p')) {
        badges.push({ label: 'HD', image: badgeImageMap['HD'], link: badgeLinks['HD'] })
      }

      if (movie.formats && movie.formats.some(f => f.type === 'Blu-ray' || f.type === 'BluRay')) {
        badges.push({ label: 'Blu-ray', image: badgeImageMap['Blu-ray'], link: badgeLinks['Blu-ray'] })
      }

      if (movie.audio && movie.audio.includes('Dolby Vision')) {
        badges.push({ label: 'Dolby Vision', image: badgeImageMap['Dolby Vision'], link: badgeLinks['Dolby Vision'] })
      }

      if (movie.audio && movie.audio.includes('Dolby Atmos')) {
        badges.push({ label: 'Dolby Atmos', image: badgeImageMap['Dolby Atmos'], link: badgeLinks['Dolby Atmos'] })
      }

      if (movie.audio && movie.audio.includes('DTS-HD MA')) {
        badges.push({ label: 'DTS-HD MA', image: badgeImageMap['DTS-HD MA'], link: badgeLinks['DTS-HD MA'] })
      }

      if (movie.audio && movie.audio.includes('TrueHD')) {
        badges.push({ label: 'Dolby Atmos TrueHD', image: badgeImageMap['Dolby Atmos TrueHD'], link: badgeLinks['Dolby Atmos TrueHD'] })
      }

      if (movie.audio && movie.audio.includes('5.1')) {
        badges.push({ label: '5.1', image: badgeImageMap['5.1'], link: badgeLinks['5.1'] })
      }

      if (movie.audio && movie.audio.includes('7.1')) {
        badges.push({ label: '7.1', image: badgeImageMap['7.1'], link: badgeLinks['7.1'] })
      }
    }

    return badges
  }

  const truncatedDesc = movie.description.length > 120
    ? movie.description.slice(0, 120) + '...'
    : movie.description

  const toggleMute = () => {
    if (playerRef.current) {
      if (isMuted) {
        playerRef.current.unMute()
      } else {
        playerRef.current.mute()
      }
      setIsMuted(!isMuted)
    }
  }

  const downloadLink = selectedFormat && movie.downloadLinks
    ? movie.downloadLinks[selectedFormat.type]
    : null

  const isLoggedIn = !!localStorage.getItem('token') || !!sessionStorage.getItem('skipRegister')

  const handleDownloadClick = (e, link) => {
    if (!isLoggedIn) {
      e.preventDefault()
      setShowLoginModal(true)
      return
    }
    // If logged in, link opens normally
  }

  const toggleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(movie.id)
    } else {
      addToWatchlist(movie.id)
    }
    setInWatchlist(!inWatchlist)
  }

  return (
    <PageTransition>
      <Navbar />

      <main className="bg-gradient-to-br from-blue-200 to-blue-100 min-h-screen">
        {/* ===== FULL-BLEED HERO ===== */}
        <section className="relative w-screen -ml-[calc((100vw-100%)/2)] h-screen overflow-hidden">
          {/* Background - Banner crossfades to Trailer (Apple TV style) */}
          <div className="absolute inset-0">
            {/* Banner image - fades out when trailer starts */}
            <motion.img
              src={movie.banner}
              alt={movie.title}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1.5s] ease-in-out ${trailerReady ? 'opacity-0' : 'opacity-100'}`}
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            {/* YouTube trailer as background - fades in */}
            {showTrailer && (
              <div className={`absolute inset-0 transition-opacity duration-[1.5s] ease-in-out ${trailerReady ? 'opacity-100' : 'opacity-0'}`}>
                {/*
                  The #yt-player div is where YouTube injects the <iframe>.
                  pointer-events-none on this div ensures mouse events never
                  reach the iframe at all, so the browser title tooltip
                  (from iframe's `title` attribute) is never triggered.
                */}
                <div id="yt-player" className="absolute inset-0 w-full h-full pointer-events-none" />

                {/*
                  TOOLTIP FIX — Full-coverage transparent interceptor overlay.

                  WHY THIS IS NEEDED:
                  YouTube's IFrame API sets title="YouTube video player" on
                  the injected <iframe>. The browser shows this as a native
                  OS tooltip on hover. Setting pointer-events:none on the
                  iframe itself (above) prevents most interactions but the
                  browser still may track mouse position over the element for
                  accessibility purposes and show the title tooltip.

                  This overlay sits on top of the entire iframe area and
                  has pointer-events:auto — so all mouse events land here
                  (on an anonymous div with no title attribute) instead of
                  on the iframe. The browser tooltip is never triggered
                  because the mouse never technically "enters" the iframe.

                  z-index 2 — above gradients (z-[1]) but below UI (z-[25]).
                */}
                <div
                  className="absolute inset-0 z-[2]"
                  style={{ pointerEvents: 'auto' }}
                  aria-hidden="true"
                />
              </div>
            )}
            {/* Gradient overlays always on top */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent z-[1]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-[1]" />
          </div>

          {/* Mute / Unmute control */}
          {showTrailer && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="absolute bottom-8 right-8 z-[30] p-2.5 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition backdrop-blur-sm"
            >
              {isMuted ? <VolumeX size={18} className="text-white/70" /> : <Volume2 size={18} className="text-white/70" />}
            </button>
          )}

          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-16 left-4 sm:left-8 z-[25] flex items-center space-x-2 text-white/60 hover:text-white transition bg-black/30 hover:bg-black/60 backdrop-blur-sm px-3 py-2 rounded-full"
          >
            <ArrowLeft size={16} />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Bottom overlay content */}
          <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 lg:px-12 pb-8 sm:pb-12 z-[25]">
            <motion.div
              className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex-1 max-w-2xl">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-3 tracking-tight leading-[1.1]">
                  {movie.title}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-sm text-white/80 mb-3">
                  <span className="font-medium text-white/90">{movie.genre.join(' · ')}</span>
                </div>

                <p className="text-sm sm:text-base text-white/70 leading-relaxed mb-3 max-w-xl">
                  {showFullDesc ? movie.description : truncatedDesc}
                  {movie.description.length > 120 && (
                    <button
                      onClick={() => setShowFullDesc(!showFullDesc)}
                      className="inline-flex items-center ml-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white px-2 py-0.5 rounded transition backdrop-blur-sm"
                    >
                      {showFullDesc ? 'LESS' : 'MORE'}
                    </button>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="text-white/90 font-medium text-sm">{movie.year}</span>
                  {movie.duration && (
                    <>
                      <span className="text-white/40">·</span>
                      <span className="text-white/90 font-medium text-sm">{movie.duration}</span>
                    </>
                  )}
                  <span className="text-white/40">·</span>
                  <div className="flex items-center gap-1">
                    <Star size={13} className="text-white/70" fill="currentColor" />
                    <span className="text-white/90 font-semibold text-sm">{movie.rating}</span>
                  </div>
                </div>

                {/* Quality Badges Section */}
                {getUniqueBadges().length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    {getUniqueBadges().map((badge, idx) => {
                      const hideText = badge.label === 'Dolby Atmos' || badge.label === 'Dolby Atmos TrueHD' || badge.label === '4K UHD' || badge.label === 'DTS-HD MA' || badge.label === 'HD' || badge.label === 'IMAX' || badge.label === 'Blu-ray' || badge.label === '4K Blu-ray' || badge.label === '60FPS' || badge.label === 'HDR'
                      const badgeContent = hideText ? (
                        <img
                          src={badge.image}
                          alt={badge.label}
                          className={`object-contain hover:scale-110 transition ${
                            badge.label === 'HDR'
                              ? 'brightness-0 invert w-16 h-8'
                              : 'w-12 h-12'
                          }`}
                          onError={(e) => { e.target.style.display = 'none' }}
                        />
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-white/40 bg-black/60 backdrop-blur-sm hover:bg-black/80 transition group">
                          <img
                            src={badge.image}
                            alt={badge.label}
                            className="w-5 h-5 object-contain group-hover:scale-110 transition"
                            onError={(e) => { e.target.style.display = 'none' }}
                          />
                          <span className="text-xs font-bold text-white">{badge.label}</span>
                        </div>
                      )

                      return badge.link ? (
                        <a key={idx} href={badge.link} target="_blank" rel="noopener noreferrer" className="cursor-pointer flex items-center">
                          {badgeContent}
                        </a>
                      ) : (
                        <div key={idx} className="flex items-center">{badgeContent}</div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="lg:text-right flex-shrink-0">
                <p className="text-white/40 text-sm mb-1">
                  <span className="text-white/30">Available in </span>
                  <span className="text-white/70 font-medium">{movie.languages.map(l => langMap[l] || l).join(', ')}</span>
                </p>
                <p className="text-white/40 text-sm">
                  <span className="text-white/30">Formats </span>
                  <span className="text-white/70 font-medium">{[...new Set(movie.formats.map(f => f.type))].join(' · ')}</span>
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ===== CONTENT BELOW HERO ===== */}
        <div className="px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto pb-20">

          {/* Language selector */}
          <Reveal variant="fadeUp" className="mt-10 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3 tracking-tight">Language</h2>
            <div className="flex flex-wrap gap-2">
              {movie.languages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                    selectedLanguage === lang
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 border border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-300'
                  }`}
                >
                  {langMap[lang] || lang}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Formats grid */}
          <Reveal variant="fadeUp" delay={0.1} className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3 tracking-tight">Formats</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {movie.formats.map((format, idx) => (
                <FormatButton
                  key={idx}
                  format={format}
                  isSelected={selectedFormat?.name === format.name}
                  onClick={() => setSelectedFormat(format)}
                />
              ))}
            </div>
          </Reveal>

          {/* Download card */}
          {selectedFormat && (
            <Reveal variant="scaleUp" className="mb-12">
              <div className="bg-gray-200/30 border border-gray-400 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-gray-900 font-semibold text-lg">
                    {selectedFormat.name}
                    <span className="text-gray-600 font-normal text-sm ml-2">
                      · {langMap[selectedLanguage] || selectedLanguage}
                    </span>
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    {selectedFormat.quality} {selectedFormat.type} format
                  </p>
                  {!isLoggedIn && (
                    <p className="text-amber-600 text-xs mt-1 font-medium">⚠ Sign in required to download</p>
                  )}
                </div>
                {downloadLink ? (
                  <a
                    href={downloadLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleDownloadClick(e, downloadLink)}
                    className="inline-flex items-center justify-center space-x-2 bg-white hover:bg-white/90 text-black px-6 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] flex-shrink-0"
                  >
                    <span>{isLoggedIn ? 'Download' : 'Sign In to Download'}</span>
                    {isLoggedIn ? <ExternalLink size={15} /> : <LogIn size={15} />}
                  </a>
                ) : (
                  <button
                    disabled
                    className="inline-flex items-center justify-center space-x-2 bg-white/10 text-white/30 px-6 py-3 rounded-full font-semibold cursor-not-allowed flex-shrink-0"
                  >
                    <span>Link Coming Soon</span>
                  </button>
                )}
              </div>
            </Reveal>
          )}

          {/* ===== ABOUT SECTION ===== */}
          <Reveal variant="fadeUp" className="mb-12 scroll-mt-20">
            <div id="about">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">About</h2>

              {/* Top 3 cards */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                <StaggerItem>
                  <HoverCard className="bg-white/20 border border-gray-300 rounded-2xl p-5 backdrop-blur-xl h-full">
                    <h3 className="text-gray-900 font-semibold text-lg mb-1">{movie.title}</h3>
                    <p className="text-gray-600 text-xs font-semibold uppercase tracking-wider mb-3">
                      {movie.genre.join(' / ')}
                    </p>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {showFullDesc ? movie.description : truncatedDesc}
                      {movie.description.length > 120 && (
                        <button
                          onClick={() => setShowFullDesc(!showFullDesc)}
                          className="ml-1 text-atv-blue hover:text-blue-400 font-semibold text-sm transition"
                        >
                          {showFullDesc ? 'LESS' : 'MORE'}
                        </button>
                      )}
                    </p>
                  </HoverCard>
                </StaggerItem>

                <StaggerItem>
                  <HoverCard className="bg-white/20 border border-gray-300 rounded-2xl p-5 backdrop-blur-xl h-full">
                    <div className="flex items-center gap-2 mb-1">
                      <Star size={18} className="text-gray-600" fill="currentColor" />
                      <span className="text-gray-900 font-bold text-2xl">{movie.rating}</span>
                      <span className="text-gray-600 text-sm">/ 10</span>
                    </div>
                    <p className="text-gray-600 text-xs font-semibold uppercase tracking-wider mb-4">IMDb Rating</p>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quality</span>
                        <span className="text-gray-800 font-medium">{[...new Set(movie.formats.map(f => f.quality))].join(', ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Formats</span>
                        <span className="text-gray-800 font-medium">{[...new Set(movie.formats.map(f => f.type))].length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Languages</span>
                        <span className="text-gray-800 font-medium">{movie.languages.length}</span>
                      </div>
                    </div>
                  </HoverCard>
                </StaggerItem>

                <StaggerItem>
                  <HoverCard className="bg-white/20 border border-gray-300 rounded-2xl p-5 backdrop-blur-xl h-full">
                    <h3 className="text-gray-900 font-semibold text-lg mb-3">Copyright</h3>
                    {movie.copyright && (
                      <p className="text-gray-700 text-sm leading-relaxed">&copy; {movie.copyright}</p>
                    )}
                  </HoverCard>
                </StaggerItem>
              </StaggerReveal>

              {/* Bottom 3 columns */}
              <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                <StaggerItem>
                  <h3 className="text-gray-900 font-bold text-2xl mb-6 tracking-tight">Information</h3>
                  <div className="space-y-5">
                    {movie.studio && (
                      <div className="pb-5 border-b border-gray-200">
                        <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Studio</p>
                        <p className="text-gray-900 text-base font-semibold">{movie.studio}</p>
                      </div>
                    )}
                    <div className="pb-5 border-b border-gray-200">
                      <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Released</p>
                      <p className="text-gray-900 text-base font-semibold">{movie.year}</p>
                    </div>
                    {movie.duration && (
                      <div className="pb-5 border-b border-gray-200">
                        <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Run Time</p>
                        <p className="text-gray-900 text-base font-semibold">{movie.duration}</p>
                      </div>
                    )}
                    {movie.rated && (
                      <div className="pb-5 border-b border-gray-200">
                        <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Rated</p>
                        <p className="text-gray-900 text-base font-semibold">{movie.rated}</p>
                      </div>
                    )}
                    <div className="pt-0">
                      <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Genre</p>
                      <p className="text-gray-900 text-base font-semibold">{movie.genre.join(', ')}</p>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <h3 className="text-gray-900 font-bold text-2xl mb-6 tracking-tight">Languages</h3>
                  <div className="space-y-5">
                    <div className="pb-5 border-b border-gray-200">
                      <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Available Audio</p>
                      <p className="text-gray-900 text-base font-semibold">{movie.languages.map(l => langMap[l] || l).join(', ')}</p>
                    </div>
                    <div className="pb-5 border-b border-gray-200">
                      <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Audio Formats</p>
                      <p className="text-gray-900 text-base font-semibold">{movie.audio.join(', ')}</p>
                    </div>
                    <div className="pt-0">
                      <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-2">Available Formats</p>
                      <p className="text-gray-900 text-base font-semibold">{movie.formats.map(f => f.name).join(', ')}</p>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <h3 className="text-gray-900 font-bold text-2xl mb-6 tracking-tight">Accessibility</h3>
                  <div className="space-y-5">
                    <div className="flex items-start gap-4 pb-5 border-b border-gray-200">
                      <span className="flex-shrink-0 mt-1 px-3 py-1.5 text-xs font-bold bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-sm">CC</span>
                      <p className="text-gray-800 text-sm leading-relaxed pt-1">
                        Closed captions refer to subtitles in available languages with the addition of relevant non-dialogue information.
                      </p>
                    </div>
                    <div className="flex items-start gap-4 pt-0">
                      <span className="flex-shrink-0 mt-1 px-3 py-1.5 text-xs font-bold bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-sm">AD</span>
                      <p className="text-gray-800 text-sm leading-relaxed pt-1">
                        Audio descriptions (AD) refer to a narration track describing what is happening on screen to provide context for those who are blind or have low vision.
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              </StaggerReveal>

              {movie.copyright && (
                <p className="text-gray-600 text-xs mt-8 pt-6 border-t border-gray-300">
                  &copy; {movie.copyright}
                </p>
              )}
            </div>
          </Reveal>

          {similarMovies.length > 0 && (
            <Reveal variant="fadeUp" className="mb-12">
              <Carousel title="Similar Movies" movies={similarMovies} variant="default" />
            </Reveal>
          )}
        </div>
      </main>

      <footer className="bg-black border-t border-white/10 text-white/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p>&copy; 2024 MovieRanger. All rights reserved.</p>
        </div>
      </footer>

      {/* Login Required Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 relative"
          >
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
            >
              <X size={20} />
            </button>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogIn size={28} className="text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sign In to Download</h3>
              <p className="text-gray-500 text-sm">
                Create a free account or sign in to access download links for <strong>{movie.title}</strong>.
              </p>
            </div>
            <div className="space-y-3">
              <Link
                to="/signin"
                className="block w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl text-center transition"
              >
                Sign In
              </Link>
              <Link
                to="/login"
                className="block w-full py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-2xl text-center border border-blue-200 transition"
              >
                Create Account
              </Link>
              <button
                onClick={() => {
                  sessionStorage.setItem('skipRegister', 'true')
                  setShowLoginModal(false)
                  if (downloadLink) window.open(downloadLink, '_blank')
                }}
                className="block w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium rounded-2xl text-center transition text-sm"
              >
                Continue as Guest
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </PageTransition>
  )
}

export default MovieDetailsPage
