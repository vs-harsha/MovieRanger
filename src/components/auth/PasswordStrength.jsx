/**
 * Analyzes password and returns a strength score 0–4.
 */
const getStrength = (password) => {
  if (!password) return { score: 0, label: '', color: 'transparent' }
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const levels = [
    { label: 'Too short',  color: '#6b7280' },
    { label: 'Weak',       color: '#ef4444' },
    { label: 'Fair',       color: '#f97316' },
    { label: 'Good',       color: '#eab308' },
    { label: 'Strong',     color: '#22c55e' },
  ]
  return { score, ...levels[score] }
}

/**
 * Visual password-strength indicator.
 * Renders 4 animated bars + a colour-coded label.
 *
 * @param {{ password: string }} props
 */
const PasswordStrength = ({ password }) => {
  const { score, label, color } = getStrength(password)
  if (!password) return null

  return (
    <div className="mt-2.5 space-y-1.5">
      {/* 4 strength bars */}
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[3px] flex-1 rounded-full transition-all duration-400"
            style={{
              backgroundColor: i <= score ? color : 'rgba(255,255,255,0.1)',
              transitionDelay: `${(i - 1) * 60}ms`,
              transitionProperty: 'background-color',
              transitionTimingFunction: 'ease',
            }}
          />
        ))}
      </div>
      {/* Label */}
      <p
        className="text-xs font-semibold transition-colors duration-300"
        style={{ color: score > 0 ? color : 'transparent' }}
      >
        {label}
      </p>
    </div>
  )
}

export default PasswordStrength
