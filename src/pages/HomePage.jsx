import { useState, useEffect, useMemo, memo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import HeroBanner from '../components/HeroBanner'
import Carousel from '../components/Carousel'
import SkeletonLoader from '../components/SkeletonLoader'
import { getTrendingMovies, getLatestReleases, getBlurayCollection, getWebdlCollection, fetchMoviesFromAPI } from '../utils/movieUtils'
import Reveal from '../components/animations/Reveal'
import { StaggerReveal, StaggerItem } from '../components/animations/StaggerReveal'
import HoverCard from '../components/animations/HoverCard'
import PageTransition from '../components/animations/PageTransition'

const HomePage = memo(() => {
  const [isLoading, setIsLoading] = useState(true)
  const [allMovies, setAllMovies] = useState([])
  const [heroMovies, setHeroMovies] = useState([])
  const location = useLocation()

  // Fetch fresh data from API on mount so admin badge changes are reflected
  useEffect(() => {
    let cancelled = false
    fetchMoviesFromAPI().then(movies => {
      if (!cancelled) {
        setAllMovies(movies)
        // Always pick fresh random hero movies from API data
        setHeroMovies([...movies].sort(() => Math.random() - 0.5).slice(0, 5))
      }
    })
    const timer = setTimeout(() => { if (!cancelled) setIsLoading(false) }, 1000)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [])

  // Scroll to hash section after load (e.g. /#trending from another page)
  useEffect(() => {
    if (!isLoading && location.hash) {
      setTimeout(() => {
        const el = document.getElementById(location.hash.slice(1))
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 300)
    }
  }, [isLoading, location.hash])

  // Memoize carousel data — avoids re-filtering localStorage on every parent render
  const trending = useMemo(() => getTrendingMovies(), [allMovies])
  const latest   = useMemo(() => getLatestReleases(), [allMovies])
  const bluray   = useMemo(() => getBlurayCollection(), [allMovies])
  const webdl    = useMemo(() => getWebdlCollection(), [allMovies])

  if (isLoading) {
    return (
      <>
        <Navbar />
        <SkeletonLoader variant="banner" />
        <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <SkeletonLoader count={6} />
        </div>
      </>
    )
  }

  return (
    <PageTransition>
      <Navbar />
      <HeroBanner movies={heroMovies} />

      <main className="bg-gradient-to-br from-blue-200 to-blue-100 min-h-screen pb-20">
        <div className="px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
          <Reveal variant="fadeUp" className="scroll-mt-32 mb-16 pt-10">
            <section id="trending">
              <Carousel title="Trending Now" movies={trending} variant="default" />
            </section>
          </Reveal>

          <Reveal variant="fadeUp" delay={0.1} className="scroll-mt-32 mb-16">
            <section id="latest">
              <Carousel title="Latest Releases" movies={latest} variant="default" />
            </section>
          </Reveal>

          <Reveal variant="fadeUp" delay={0.1} className="scroll-mt-32 mb-16">
            <section>
              <Carousel title="Blu-ray Collection" movies={bluray} variant="default" />
            </section>
          </Reveal>

          <Reveal variant="fadeUp" delay={0.1} className="scroll-mt-32 mb-16">
            <section>
              <Carousel title="WEB-DL Collection" movies={webdl} variant="default" />
            </section>
          </Reveal>

          {/* All Movies Grid */}
          <Reveal variant="fadeUp" className="scroll-mt-32">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">Browse All</h2>
            {/* movie-card-grid class adds CSS containment so grid layout
                doesn't trigger reflow of the rest of the page on hover */}
            <StaggerReveal className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 movie-card-grid">
              {allMovies.map((movie) => (
                <StaggerItem key={movie.id}>
                  <Link to={`/movie/${movie.id}`} className="group block">
                    <HoverCard className="relative aspect-[2/3] rounded-xl overflow-hidden bg-card border border-gray-300 hover:border-gray-500">
                      {/* loading="lazy" + decoding="async": images in the "Browse All" grid
                          are below the fold. The browser skips decoding until they're near
                          the viewport, keeping the main thread free during scroll. */}
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-opacity duration-300" />
                    </HoverCard>
                    <h3 className="text-gray-900 font-medium text-sm mt-2 truncate">{movie.title}</h3>
                    <p className="text-gray-600 text-xs">{movie.year}</p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </Reveal>
        </div>
      </main>

      {/* Footer */}
      <Reveal variant="fadeUp">
        <footer className="bg-black border-t border-white/10 text-white/40 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="text-white font-semibold mb-4">MovieRanger</h4>
                <p className="text-sm text-white/40">Premium Blu-ray &amp; WEB-DL Movie Hub</p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Categories</h4>
                <ul className="text-sm space-y-2">
                  <li><a href="#trending" className="hover:text-white">Trending</a></li>
                  <li><a href="#latest" className="hover:text-white">Latest</a></li>
                  <li><Link to="/bluray" className="hover:text-white">Blu-ray</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Formats</h4>
                <ul className="text-sm space-y-2">
                  <li><Link to="/bluray?quality=iso" className="hover:text-white">ISO Collections</Link></li>
                  <li><Link to="/bluray?quality=remux" className="hover:text-white">REMUX</Link></li>
                  <li><Link to="/bluray?quality=webdl" className="hover:text-white">WEB-DL</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Support</h4>
                <ul className="text-sm space-y-2">
                  <li><a href="#" className="hover:text-white">About</a></li>
                  <li><a href="#" className="hover:text-white">Contact</a></li>
                  <li><a href="#" className="hover:text-white">FAQ</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-white/10 pt-8 text-center text-sm text-white/30">
              <p>&copy; 2024 MovieRanger. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </Reveal>
    </PageTransition>
  )
})

HomePage.displayName = 'HomePage'
export default HomePage
