import { motion } from 'framer-motion'
import { memo } from 'react'

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    // Reduced from 0.5s → faster feel, less time waiting for animation
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
}

/**
 * StaggerReveal — scroll-triggered stagger animation container.
 *
 * Performance notes:
 *  • maxItems caps the effective stagger so large grids (30+ movies) don't
 *    have the last card appearing 2+ seconds after the first.
 *  • `once: true` (default) means the animation fires only the first time
 *    the element enters the viewport. Re-scrolling past it won't re-animate.
 *  • staggerChildren: 0.06 (reduced from 0.08) for a tighter cascade.
 *  • Wrapped in React.memo: doesn't re-render if parent updates but these
 *    props haven't changed.
 */
const StaggerReveal = memo(({
  children,
  className = '',
  once = true,
  amount = 0.1,
  stagger = 0.06,    // reduced from 0.08 — tighter cascade
  delayChildren = 0.05,
  maxItems = 12,     // reduced from 20 — last card max at 0.72s delay
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
})

StaggerReveal.displayName = 'StaggerReveal'

/**
 * StaggerItem — individual animated child inside StaggerReveal.
 *
 * @param {number} index - pass the map() index so items beyond maxItems
 *   animate immediately rather than waiting the full cascade delay.
 * @param {number} maxItems - should match the parent StaggerReveal's maxItems.
 */
const StaggerItem = memo(({ children, className = '', index = 0, maxItems = 12 }) => {
  // Items beyond maxItems get an instant animation (no stagger delay)
  // This prevents blank grid spaces for 2+ seconds on large movie lists.
  const overrideTransition = index >= maxItems
    ? { duration: 0.3, delay: 0, ease: 'easeOut' }
    : undefined

  return (
    <motion.div
      variants={item}
      transition={overrideTransition}
      className={className}
    >
      {children}
    </motion.div>
  )
})

StaggerItem.displayName = 'StaggerItem'

export { StaggerReveal, StaggerItem }
