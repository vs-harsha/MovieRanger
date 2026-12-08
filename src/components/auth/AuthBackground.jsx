import { useEffect, useRef } from 'react'

/**
 * Shared cinematic background for all auth pages.
 * - 5 slow-drifting glowing orbs (GPU-accelerated CSS animations)
 * - Subtle dot-grid overlay
 * - Cursor glow (ref-based DOM mutation — zero React re-renders)
 *
 * Usage: render inside a `position: relative; overflow: hidden` parent
 */
const AuthBackground = () => {
  const glowRef = useRef(null)

  useEffect(() => {
    const onMove = (e) => {
      if (glowRef.current) {
        // Direct DOM style mutation — never triggers React reconciliation
        glowRef.current.style.transform =
          `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div aria-hidden="true" className="auth-bg-root">
      {/* Base gradient */}
      <div className="auth-bg-base" />

      {/* Animated orbs */}
      <div className="auth-orb auth-orb--1" />
      <div className="auth-orb auth-orb--2" />
      <div className="auth-orb auth-orb--3" />
      <div className="auth-orb auth-orb--4" />
      <div className="auth-orb auth-orb--5" />

      {/* Subtle grid overlay */}
      <div className="auth-grid-overlay" />

      {/* Film-strip light leak (top) */}
      <div className="auth-light-leak" />

      {/* Cursor glow — DOM-only, no state */}
      <div className="auth-cursor-glow" ref={glowRef} />
    </div>
  )
}

export default AuthBackground
