import { useState } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import PageTransition from '../components/animations/PageTransition'

const QualityBadgesPage = () => {
  const [selectedMovie, setSelectedMovie] = useState(null)

  // Badge definitions with PNG logos
  const badges = {
    video: [
      { id: 'uhd', label: '4K', color: 'from-blue-700 to-indigo-800', image: '/badges/4k.png' },
      { id: 'fhd', label: '1080p', color: 'from-cyan-600 to-cyan-800', image: '/badges/bluray.png' },
      { id: '720p', label: '720p', color: 'from-blue-800 to-purple-800', image: '/badges/bluray.png' },
    ],
    audio: [
      { id: 'dolby-atmos', label: 'Dolby Atmos', color: 'from-orange-600 to-orange-800', image: '/badges/DolbyAtmos.png' },
      { id: 'dolby-vision', label: 'Dolby Vision', color: 'from-emerald-600 to-emerald-800', image: '/badges/Dolby Vision.png' },
      { id: 'dts-hd', label: 'DTS-HD MA', color: 'from-blue-600 to-indigo-800', image: '/badges/dts-logo.png' },
      { id: '51', label: '5.1', color: 'from-amber-600 to-amber-800', image: '/badges/Dolby_Digital.png' },
      { id: 'truehd', label: 'TrueHD', color: 'from-blue-700 to-sky-800', image: '/badges/4k-bluray.png' },
    ],
    formats: [
      { id: 'iso', label: 'ISO', color: 'from-indigo-600 to-indigo-800', image: '/badges/4k.png' },
      { id: 'remux', label: 'REMUX', color: 'from-violet-600 to-violet-800', image: '/badges/DolbyAtmos.png' },
      { id: 'webdl', label: 'WEB-DL', color: 'from-sky-600 to-sky-800', image: '/badges/dts-logo.png' },
      { id: 'bluray', label: 'Blu-ray', color: 'from-teal-600 to-teal-800', image: '/badges/bluray.png' },
    ],
  }

  const Badge = ({ badge, size = 'md' }) => {
    const sizeClasses = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-2 py-0.5 text-xs',
      lg: 'px-6 py-3 text-lg',
      xl: 'px-8 py-4 text-2xl',
    }

    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`${sizeClasses[size]} rounded-lg border-2 border-white/30 bg-gradient-to-br ${badge.color} text-white font-bold shadow-lg hover:shadow-xl transition cursor-pointer group relative overflow-hidden flex items-center gap-2`}
      >
        <span className="relative z-10 flex items-center gap-2 w-full">
          {badge.image && (
            <img 
              src={badge.image} 
              alt={badge.label}
              className="w-3 h-3 sm:w-4 sm:h-4 object-contain group-hover:scale-110 transition"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          )}
          <span>{badge.label}</span>
        </span>
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition" />
      </motion.div>
    )
  }

  const BadgeGrid = ({ title, badgeList }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-12"
    >
      <h2 className="text-3xl font-bold text-gray-900 mb-6">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {badgeList.map((badge, idx) => (
          <div key={idx} className="group">
            <Badge badge={badge} size="md" />
            <p className="text-gray-700 text-xs mt-2 group-hover:text-gray-800 transition">{badge.label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  )

  const FeaturedBadges = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-16"
    >
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Quality Badges</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Large Display */}
        <motion.div
          className="flex flex-wrap gap-4 items-center justify-center p-8 rounded-xl bg-gradient-to-br from-black/40 to-black/20 border border-white/20"
          whileHover={{ borderColor: 'rgba(255,255,255,0.4)' }}
        >
          <Badge badge={badges.video[0]} size="lg" />
          <Badge badge={badges.audio[0]} size="lg" />
          <Badge badge={badges.formats[0]} size="lg" />
        </motion.div>

        {/* Info Section */}
        <div className="text-gray-900 space-y-4">
          <h3 className="text-2xl font-bold">Quality Standards</h3>
          <p className="text-gray-700">
            Choose from a wide range of video quality, audio formats, and file types to match your preferences.
          </p>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>✓ Video Qualities (4K, 1080p, 720p)</li>
            <li>✓ Audio Formats (Dolby, DTS, TrueHD)</li>
            <li>✓ File Types (ISO, REMUX, WEB-DL, Blu-ray)</li>
          </ul>
        </div>
      </div>
    </motion.div>
  )

  return (
    <PageTransition>
      <Navbar />

      <main className="bg-gradient-to-br from-blue-200 to-blue-100 min-h-screen">
        {/* Header */}
        <section className="relative py-16 px-4 sm:px-8 lg:px-12 bg-gradient-to-b from-blue-950/30 to-black">
          <div className="max-w-7xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-4 tracking-tight"
            >
              Quality Badges
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-700 max-w-2xl mx-auto"
            >
              Explore all available quality standards, audio formats, and file types for your movies
            </motion.p>
          </div>
        </section>

        {/* Content */}
        <section className="py-16 px-4 sm:px-8 lg:px-12">
          <div className="max-w-7xl mx-auto">
            {/* Featured */}
            <FeaturedBadges />

            {/* Video Quality */}
            <BadgeGrid title="📹 Video Quality" badgeList={badges.video} />

            {/* Audio Formats */}
            <BadgeGrid title="🔊 Audio Formats" badgeList={badges.audio} />

            {/* File Formats */}
            <BadgeGrid title="💾 File Formats" badgeList={badges.formats} />

            {/* Usage Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 p-8 rounded-xl bg-gradient-to-br from-white/30 to-white/40 border border-gray-400"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-4">How to Use These Badges</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-gray-700">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Video Quality</h4>
                  <p className="text-sm">Choose your preferred resolution based on your display and storage capacity.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Audio Formats</h4>
                  <p className="text-sm">Select audio formats compatible with your home theater or device setup.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">File Types</h4>
                  <p className="text-sm">Pick file formats based on your playback device and streaming capabilities.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}

export default QualityBadgesPage
