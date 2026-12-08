import { motion } from 'framer-motion'

/**
 * AnimatePresence wrapper for page transitions.
 * Wrap route content with this for enter/exit animations.
 */
const PageTransition = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
)

export default PageTransition
