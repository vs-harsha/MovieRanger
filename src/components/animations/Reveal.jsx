import { motion, memo as fmMemo } from 'framer-motion'
import { memo } from 'react'

const presets = {
  fadeUp: {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0 },
  },
  fadeDown: {
    hidden: { opacity: 0, y: -30 },
    visible: { opacity: 1, y: 0 },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0 },
  },
  fadeRight: {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0 },
  },
  scaleUp: {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1 },
  },
  // FIXED: was { filter: 'blur(10px)' } → NOT GPU composited, repainted ALL
  // children every animation frame. Replaced with opacity + scale which ARE
  // compositor-only (zero repaint, runs on the GPU thread).
  blur: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
  },
  flip: {
    hidden: { opacity: 0, rotateX: -20 },
    visible: { opacity: 1, rotateX: 0 },
  },
}

/**
 * Scroll-triggered reveal animation component.
 * Wrapped in React.memo — prevents re-render when parent re-renders
 * with structurally identical props (same children, variant, delay).
 */
const Reveal = memo(({
  children,
  variant = 'fadeUp',
  delay = 0,
  duration = 0.5,   // reduced from 0.6 → snappier feel
  className = '',
  once = true,
  amount = 0.15,
}) => {
  const v = presets[variant] || presets.fadeUp

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={v}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
})

Reveal.displayName = 'Reveal'
export default Reveal

