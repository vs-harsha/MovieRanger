import { useState, useEffect } from 'react'
import { Palette, RefreshCw, Download } from 'lucide-react'
import Navbar from '../components/Navbar'

const ThemeCustomizer = () => {
  const [colors, setColors] = useState({
    primary: '#96C2DB',      // Blue-grey primary
    secondary: '#E5EDF1',    // Light blue-grey secondary
    accent: '#007bff',       // Brand accent
    background: '#FFFFFF',   // White background
    dark: '#2C3E50',         // Dark text
  })

  const [presets, setPresets] = useState({
    bluegrey: {
      name: 'Blue-Grey',
      primary: '#96C2DB',
      secondary: '#E5EDF1',
      accent: '#007bff',
      background: '#FFFFFF',
      dark: '#2C3E50',
    },
    whitelilac: {
      name: 'White Lilac',
      primary: '#F8F8F9',
      secondary: '#111439',
      accent: '#007bff',
      background: '#FFFFFF',
      dark: '#000000',
    },
    ocean: {
      name: 'Ocean',
      primary: '#0066CC',
      secondary: '#E8F4FF',
      accent: '#FF6B35',
      background: '#FFFFFF',
      dark: '#003D99',
    },
    sunset: {
      name: 'Sunset',
      primary: '#FF6B9D',
      secondary: '#FFC8DD',
      accent: '#FFA500',
      background: '#FFF5E1',
      dark: '#333333',
    },
  })

  // Load saved colors from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('movierangerTheme')
    if (saved) {
      try {
        setColors(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to load theme')
      }
    }
  }, [])

  // Apply colors to CSS variables
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-primary', colors.primary)
    root.style.setProperty('--color-secondary', colors.secondary)
    root.style.setProperty('--color-accent', colors.accent)
    root.style.setProperty('--color-background', colors.background)
    root.style.setProperty('--color-dark', colors.dark)
    
    // Update body background
    document.body.style.background = `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`
    
    // Save to localStorage
    localStorage.setItem('movierangerTheme', JSON.stringify(colors))
  }, [colors])

  const handleColorChange = (key, value) => {
    setColors(prev => ({ ...prev, [key]: value }))
  }

  const applyPreset = (preset) => {
    setColors(preset)
  }

  const resetToDefault = () => {
    setColors(presets.bluegrey)
  }

  const exportTheme = () => {
    const json = JSON.stringify(colors, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'movierangerTheme.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const ColorInput = ({ label, colorKey, value }) => (
    <div className="flex flex-col gap-3 p-4 bg-gray-200/30 rounded-xl border border-gray-400 hover:border-gray-500 transition">
      <label className="text-gray-900 font-medium text-sm">{label}</label>
      <div className="flex gap-3 items-center">
        <input
          type="color"
          value={value}
          onChange={(e) => handleColorChange(colorKey, e.target.value)}
          className="w-16 h-16 rounded-lg cursor-pointer border-2 border-gray-400 hover:border-gray-600 transition"
        />
        <div className="flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => handleColorChange(colorKey, e.target.value)}
            className="w-full px-3 py-2 bg-white/60 border border-gray-400 rounded-lg text-gray-900 text-sm font-mono focus:outline-none focus:border-gray-600 transition"
            placeholder="#000000"
          />
        </div>
      </div>
    </div>
  )

  return (
    <>
      <Navbar />
      <main className="min-h-screen pb-20" style={{
        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`
      }}>
        <div className="pt-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <Palette size={32} className="text-gray-900" />
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">Theme Customizer</h1>
            </div>
            <p className="text-gray-700 text-lg">Customize colors for your MovieRanger experience</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Color Inputs */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Color Settings</h2>
              
              <ColorInput label="Primary Color" colorKey="primary" value={colors.primary} />
              <ColorInput label="Secondary Color" colorKey="secondary" value={colors.secondary} />
              <ColorInput label="Accent Color" colorKey="accent" value={colors.accent} />
              <ColorInput label="Background Color" colorKey="background" value={colors.background} />
              <ColorInput label="Dark Text Color" colorKey="dark" value={colors.dark} />

              {/* Preview */}
              <div className="mt-8 p-8 bg-white/20 rounded-xl border border-gray-400 backdrop-blur-sm">
                <h3 className="text-gray-900 font-bold mb-4">Preview</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {Object.entries(colors).map(([key, value]) => (
                    <div key={key} className="text-center">
                      <div 
                        className="w-full h-20 rounded-lg mb-2 border-2 border-gray-400"
                        style={{ backgroundColor: value }}
                      />
                      <p className="text-gray-700 text-xs capitalize">{key}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Presets & Controls */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Presets</h2>
              
              <div className="space-y-3 mb-8">
                {Object.entries(presets).map(([key, preset]) => (
                  <button
                    key={key}
                    onClick={() => applyPreset(preset)}
                    className="w-full px-4 py-3 bg-white/40 hover:bg-white/50 border border-gray-400 rounded-lg text-gray-900 font-medium transition flex items-center gap-2"
                  >
                    <div className="flex gap-1">
                      {[preset.primary, preset.secondary, preset.accent].map((color, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    {preset.name}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={resetToDefault}
                  className="w-full px-4 py-3 bg-white/40 hover:bg-white/50 border border-gray-400 rounded-lg text-gray-900 font-medium transition flex items-center justify-center gap-2"
                >
                  <RefreshCw size={18} />
                  Reset to Default
                </button>
                
                <button
                  onClick={exportTheme}
                  className="w-full px-4 py-3 bg-white/40 hover:bg-white/50 border border-gray-400 rounded-lg text-gray-900 font-medium transition flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Export Theme
                </button>
              </div>

              {/* Current Values */}
              <div className="mt-8 p-4 bg-white/20 rounded-lg border border-gray-400">
                <h3 className="text-gray-900 font-semibold mb-3 text-sm">Current Values</h3>
                <div className="space-y-2 text-xs">
                  {Object.entries(colors).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-gray-700">
                      <span className="capitalize">{key}:</span>
                      <span className="font-mono text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default ThemeCustomizer
