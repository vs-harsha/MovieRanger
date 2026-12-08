import { useMemo, memo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MovieCard from './MovieCard'
import { useCarousel } from '../hooks/useCarousel'

// Minimum number of movies required to enable the infinite loop.
// With fewer movies the triple-clone set would be too narrow to fill
// the viewport, making the boundary teleport visible.
const MIN_FOR_INFINITE = 3

/**
 * Carousel — Premium infinite auto-scrolling movie row.
 *
 * How the infinite loop works:
 *   We render three copies of the movies list side-by-side:
 *     [ copy A | copy B (original) | copy C ]
 *   The scroll position is initialized to the start of copy B.
 *   The RAF loop in useCarousel increments scrollLeft continuously.
 *   Whenever scrollLeft drifts into copy A or copy C, it is instantly
 *   "teleported" back to the equivalent position in copy B.
 *   Because copies A, B and C are pixel-identical, this teleport is
 *   completely invisible to the user — no flicker, no jump.
 *
 * Card sizing is unchanged from the original Carousel:
 *   w-32 sm:w-40 md:w-44 lg:w-48
 */
const Carousel = memo(({ title, movies, variant = 'default' }) => {
  const isInfinite = movies.length >= MIN_FOR_INFINITE

  // Triple the list for seamless infinite loop.
  // useMemo: only recalculates when the movies array reference changes.
  // Keys are suffixed with _0/_1/_2 so React can distinguish the three copies.
  const tripleMovies = useMemo(() => {
    if (!isInfinite) return movies
    return [
      ...movies.map((m) => ({ ...m, _copyKey: `${m.id}_0` })),
      ...movies.map((m) => ({ ...m, _copyKey: `${m.id}_1` })),
      ...movies.map((m) => ({ ...m, _copyKey: `${m.id}_2` })),
    ]
  }, [movies, isInfinite])

  const { containerRef, arrowLeft, arrowRight, trackHandlers } = useCarousel()

  return (
    <section className="mb-8 sm:mb-10 md:mb-12 carousel-section">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 tracking-tight">
        {title}
      </h2>

      {/*
        Outer wrapper: relative so arrows + fade overlays can be
        absolutely positioned relative to it.
        role="region" + aria-label makes screen readers announce
        the section name when the user tabs into it.
      */}
      <div
        className="carousel-wrapper"
        role="region"
        aria-label={`${title} carousel`}
      >

        {/* ── Left Arrow ───────────────────────────────────────────── */}
        {isInfinite && (
          <button
            onClick={arrowLeft}
            className="carousel-arrow carousel-arrow--left"
            aria-label={`Scroll ${title} left`}
            tabIndex={-1}   /* keyboard nav is on the track via ArrowLeft key */
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
        )}

        {/* ── Right Arrow ──────────────────────────────────────────── */}
        {isInfinite && (
          <button
            onClick={arrowRight}
            className="carousel-arrow carousel-arrow--right"
            aria-label={`Scroll ${title} right`}
            tabIndex={-1}
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        )}

        {/* ── Gradient fade edges ───────────────────────────────────
            These create the "cards sliding under the edge" effect
            seen on Netflix and Prime Video. The gradient color must
            match the page background (blue-100 ≈ #dbeafe).
        ─────────────────────────────────────────────────────────── */}
        {isInfinite && (
          <>
            <div className="carousel-fade carousel-fade--left"  aria-hidden="true" />
            <div className="carousel-fade carousel-fade--right" aria-hidden="true" />
          </>
        )}

        {/* ── Scroll track ─────────────────────────────────────────
            overflow-x: scroll so scrollLeft works.
            scrollbar-hide: hides the native scrollbar (CSS in index.css).
            touch-action: pan-y: browser handles vertical page scroll;
              we handle horizontal drag via Pointer Events.
            tabIndex=0: makes the track keyboard-focusable.
            select-none: prevents text selection while dragging.
        ─────────────────────────────────────────────────────────── */}
        <div
          ref={containerRef}
          tabIndex={0}
          className={`carousel-track flex gap-3 sm:gap-4 pb-2 overflow-x-scroll scrollbar-hide${isInfinite ? ' select-none' : ''}`}
          {...trackHandlers}
        >
          {(isInfinite ? tripleMovies : movies).map((movie, idx) => (
            <div
              key={isInfinite ? movie._copyKey : movie.id}
              className="flex-shrink-0 w-32 sm:w-40 md:w-44 lg:w-48 carousel-card"
              // data-carousel-card is read by the hook to measure card step width
              data-carousel-card="true"
            >
              <MovieCard movie={movie} variant={variant} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
})

Carousel.displayName = 'Carousel'
export default Carousel
