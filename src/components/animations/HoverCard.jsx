import { motion } from 'framer-motion'
import { memo } from 'react'

/**
 * Card with hover tilt + lift. Uses GPU-composited properties only:
 *   - `y` (translateY) and `scale` → handled by the compositor thread, zero repaint
 *   - boxShadow is intentionally EXCLUDED from whileHover because it triggers
 *     a full repaint every animation frame (not composited by the GPU).
 *     Shadow is instead applied via a CSS hover class which the browser
 *     batches and paints only once on hover state change.
 */
const HoverCard = memo(({ children, className = '' }) => (
  <motion.div
    whileHover={{ y: -6, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    className={`hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] ${className}`}
    style={{ transitionProperty: 'box-shadow', transitionDuration: '0.3s' }}
  >
    {children}
  </motion.div>
))

HoverCard.displayName = 'HoverCard'

export default HoverCard
