/**
 * useCarousel — Premium infinite carousel hook (v4 — no auto-scroll)
 *
 * Auto-scroll removed per user request.
 * The RAF loop is kept for drag momentum + infinite-loop boundary wrapping.
 * All interaction state (drag, arrows, wheel) is unchanged.
 */

import { useRef, useEffect, useCallback } from 'react'

// ─── Constants ───────────────────────────────────────────────────────────────
const RESUME_DELAY      = 1500   // ms after drag/wheel before momentum fully settles
const MOMENTUM_DECAY    = 0.91   // velocity multiplier per RAF frame after drag
const ARROW_DURATION    = 480    // ms for arrow-click eased animation
const MIN_DRAG_PX       = 8      // px threshold: click vs drag
const ARROW_SCROLL_RATIO = 0.82  // fraction of visible width scrolled per arrow click

// Cubic ease-in-out for arrow animation — smooth acceleration + deceleration
const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useCarousel() {
  const containerRef = useRef(null)

  // Auto-scroll refs (kept for arrow animation flag + momentum)
  const singleWRef     = useRef(0)    // width of one copy in the triple-clone
  const resumeTimerRef = useRef(null) // used by drag/wheel to settle momentum
  const isArrowAnimRef = useRef(false)

  // Drag refs
  const isDraggingRef  = useRef(false)
  const dragStartXRef  = useRef(0)
  const scrollStartRef = useRef(0)
  const velocityRef    = useRef(0)
  const lastPXRef      = useRef(0)
  const lastPTRef      = useRef(0)
  const hasDraggedRef  = useRef(false)   // true only after ≥ MIN_DRAG_PX moved
  const momentumRafRef = useRef(null)

  // Window-level listener refs (for cleanup)
  const winMoveRef = useRef(null)
  const winUpRef   = useRef(null)

  // ─── Helpers ─────────────────────────────────────────────────────────────
  const c = () => containerRef.current

  // Teleport scroll position to stay inside the middle copy of the triple-clone.
  // This makes the infinite loop seamless — the jump is pixel-identical.
  const wrapBoundary = useCallback(() => {
    const el = c()
    const W  = singleWRef.current
    if (!el || W === 0) return
    if      (el.scrollLeft >= W * 2) el.scrollLeft -= W
    else if (el.scrollLeft <  W)     el.scrollLeft += W
  }, [])

  // pause() is now only used by drag/wheel to cancel momentum timers
  const pause = useCallback(() => {
    clearTimeout(resumeTimerRef.current)
  }, [])

  const scheduleResume = useCallback(() => {
    clearTimeout(resumeTimerRef.current)
    // No auto-scroll to resume; this timer is now only cosmetic (clears state)
  }, [])

  const cancelMomentum = useCallback(() => {
    if (momentumRafRef.current) {
      cancelAnimationFrame(momentumRafRef.current)
      momentumRafRef.current = null
    }
  }, [])

  // ─── Init + RAF loop ──────────────────────────────────────────────────────
  // The RAF loop is kept for:
  //   1. Infinite-loop boundary wrapping during drag (wrapBoundary)
  //   2. Post-drag momentum animation
  //   3. Arrow-click eased animation
  // Auto-scroll (el.scrollLeft += SPEED * dt) has been removed.
  useEffect(() => {
    let r1, r2
    const init = () => {
      const el = c()
      if (!el || el.scrollWidth === 0) return
      singleWRef.current = el.scrollWidth / 3
      // Start in the middle copy so arrows can go left immediately
      el.scrollLeft = singleWRef.current
    }
    // Two-frame delay: wait for layout + paint before measuring scrollWidth
    r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(init) })

    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      cancelMomentum()
      clearTimeout(resumeTimerRef.current)
      if (winMoveRef.current) window.removeEventListener('mousemove', winMoveRef.current)
      if (winUpRef.current)   window.removeEventListener('mouseup',   winUpRef.current)
    }
  }, [cancelMomentum])

  // ─── ResizeObserver: re-measure on layout change ─────────────────────────
  useEffect(() => {
    const el = c()
    if (!el) return
    const ro = new ResizeObserver(() => {
      if (el.scrollWidth > 0) singleWRef.current = el.scrollWidth / 3
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ─── Mouse wheel / touchpad horizontal scroll ─────────────────────────────
  // Registered as a native non-passive listener so we can call preventDefault()
  // and stop the page from scrolling vertically when the user intends to swipe
  // the carousel horizontally (deltaX dominant on trackpads).
  // For vertical wheel (deltaY dominant, e.g. mouse wheel scroll), we let the
  // event through as-is — page scroll happens normally.
  useEffect(() => {
    const el = c()
    if (!el) return

    const onWheel = (e) => {
      // Horizontal swipe (trackpad two-finger, mouse wheel tilt)
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)

      if (isHorizontal) {
        e.preventDefault() // stop page-level horizontal scroll
        cancelMomentum()
        pause()
        el.scrollLeft += e.deltaX
        wrapBoundary()
        scheduleResume()
      }
      // Vertical scroll: let browser handle it (don't interfere with page scroll)
    }

    // passive: false → allows preventDefault() for horizontal swipes
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [pause, scheduleResume, cancelMomentum, wrapBoundary])

  // ─── Touch (mobile): passive pause/resume ────────────────────────────────
  useEffect(() => {
    const el = c()
    if (!el) return
    const onStart = () => {
      // Reset hasDraggedRef on every touch so a previous scroll's
      // hasDraggedRef=true can't suppress the next tap's navigation.
      hasDraggedRef.current = false
      pause()
    }
    const onEnd = () => scheduleResume()
    el.addEventListener('touchstart',  onStart, { passive: true })
    el.addEventListener('touchend',    onEnd,   { passive: true })
    el.addEventListener('touchcancel', onEnd,   { passive: true })
    return () => {
      el.removeEventListener('touchstart',  onStart)
    }
  }, [])

  // ─── Hover: no-op since auto-scroll is removed ────────────────────────────
  // Kept as empty handlers so Carousel.jsx doesn't need to change.
  const onMouseEnter = useCallback(() => {}, [])
  const onMouseLeave = useCallback(() => {}, [])

  // ─── Mouse drag ───────────────────────────────────────────────────────────
  // `data-dragging` is set ONLY after MIN_DRAG_PX movement — NOT on mousedown.
  // This prevents `.carousel-card { pointer-events: none }` from activating
  // during a clean click (which was the root cause of the navigation bug).
  const onMouseDown = useCallback((e) => {
    if (e.button !== 0) return
    const el = c()
    if (!el) return

    cancelMomentum()
    isDraggingRef.current  = true
    hasDraggedRef.current  = false   // always fresh on new press
    dragStartXRef.current  = e.clientX
    scrollStartRef.current = el.scrollLeft
    velocityRef.current    = 0
    lastPXRef.current      = e.clientX
    lastPTRef.current      = performance.now()

    document.body.style.userSelect = 'none'
    pause()

    const handleMove = (ev) => {
      if (!isDraggingRef.current) return
      const now = performance.now()
      const dx  = ev.clientX - lastPXRef.current
      const dt  = now - lastPTRef.current

      if (dt > 0) velocityRef.current = dx / dt
      lastPXRef.current = ev.clientX
      lastPTRef.current = now

      const totalDx = Math.abs(ev.clientX - dragStartXRef.current)
      if (totalDx > MIN_DRAG_PX) {
        hasDraggedRef.current = true
        if (el && !el.dataset.dragging) {
          el.dataset.dragging        = 'true'
          document.body.style.cursor = 'grabbing'
        }
      }

      el.scrollLeft = scrollStartRef.current - (ev.clientX - dragStartXRef.current)
      wrapBoundary()
    }

    const handleUp = () => {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false
      const elUp = c()

      if (elUp) delete elUp.dataset.dragging
      document.body.style.cursor     = ''
      document.body.style.userSelect = ''

      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup',   handleUp)
      winMoveRef.current = null
      winUpRef.current   = null

      // Post-drag momentum: fling in the direction the user released
      const v0  = -velocityRef.current * 14
      let   vel = v0
      const moTick = () => {
        if (Math.abs(vel) < 0.4) {
          scheduleResume()
          momentumRafRef.current = null
          return
        }
        const container = c()
        if (container) {
          container.scrollLeft += vel
          wrapBoundary()
        }
        vel *= MOMENTUM_DECAY
        momentumRafRef.current = requestAnimationFrame(moTick)
      }
      momentumRafRef.current = requestAnimationFrame(moTick)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup',   handleUp)
    winMoveRef.current = handleMove
    winUpRef.current   = handleUp
  }, [pause, scheduleResume, cancelMomentum, wrapBoundary])

  // ─── Suppress click-after-drag ────────────────────────────────────────────
  // Fires in DOM capture phase (parent → child), before MovieCard's onClick.
  // Only blocks when hasDraggedRef=true, i.e. pointer moved ≥ MIN_DRAG_PX.
  const onClickCapture = useCallback((e) => {
    if (hasDraggedRef.current) {
      e.stopPropagation()
      e.preventDefault()
      hasDraggedRef.current = false
    }
  }, [])

  // ─── Arrow navigation — scroll 82% of visible width ──────────────────────
  //
  // ★ THIS IS THE KEY CHANGE FROM v3 ★
  //
  // Old: step = kids[1].offsetLeft - kids[0].offsetLeft  → 1 card width
  // New: step = el.clientWidth * ARROW_SCROLL_RATIO       → ~82% of viewport
  //
  // `el.clientWidth` is the visible width of the scroll container.
  // Multiplying by 0.82 gives:
  //   1280px viewport → ~1050px step → 5-6 cards (lg:w-48 = 192px + 16px gap)
  //    768px viewport →  ~630px step → 3-4 cards
  //    375px viewport →  ~308px step → 1-2 cards
  //
  // The animation uses cubic ease-in-out over ARROW_DURATION ms for a
  // smooth, cinematic feel. Auto-scroll resumes 2s after the animation ends.
  const scrollByViewport = useCallback((direction) => {
    const el = c()
    if (!el) return

    // If an arrow animation is already in progress, allow queuing by using
    // the CURRENT scrollLeft as the new `from` (not the original position).
    // This makes rapid clicking feel responsive instead of laggy.
    cancelMomentum()
    pause()
    isArrowAnimRef.current = true

    // ★ Use clientWidth (visible viewport) not card width
    const step = el.clientWidth * ARROW_SCROLL_RATIO
    const from = el.scrollLeft
    const to   = from + direction * step
    const t0   = performance.now()

    const animTick = (ts) => {
      const progress = Math.min((ts - t0) / ARROW_DURATION, 1)
      el.scrollLeft  = from + (to - from) * easeInOut(progress)
      wrapBoundary()

      if (progress < 1) {
        requestAnimationFrame(animTick)
      } else {
        isArrowAnimRef.current = false
        scheduleResume()
      }
    }
    requestAnimationFrame(animTick)
  }, [pause, scheduleResume, wrapBoundary, cancelMomentum])

  const arrowLeft  = useCallback(() => scrollByViewport(-1), [scrollByViewport])
  const arrowRight = useCallback(() => scrollByViewport(1),  [scrollByViewport])

  // ─── Keyboard ─────────────────────────────────────────────────────────────
  const onKeyDown = useCallback((e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); arrowLeft()  }
    if (e.key === 'ArrowRight') { e.preventDefault(); arrowRight() }
  }, [arrowLeft, arrowRight])

  return {
    containerRef,
    arrowLeft,
    arrowRight,
    trackHandlers: {
      onMouseEnter,
      onMouseLeave,
      onMouseDown,
      onClickCapture,
      onKeyDown,
    },
  }
}
