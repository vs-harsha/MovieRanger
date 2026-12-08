import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  },

  build: {
    // esbuild is the fastest minifier and produces near-identical output to terser
    minify: 'esbuild',

    // Sourcemaps are only needed for debugging production builds.
    // Disabling them removes the .map files from the output, speeding up build
    // and reducing the number of network requests for end users.
    sourcemap: false,

    // Raise warning threshold to 600 kB since framer-motion is large
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual chunk splitting: separate stable third-party libraries into
        // their own cacheable chunks. These rarely change between deploys,
        // so returning users get them from browser cache (zero network cost).
        manualChunks: {
          // React runtime — changes only when React itself is upgraded
          'vendor-react': ['react', 'react-dom'],

          // Router — changes only when react-router-dom is upgraded
          'vendor-router': ['react-router-dom'],

          // Framer Motion is large (~140 kB gzip). Isolating it means
          // the animation lib is cached independently from app code.
          'vendor-framer': ['framer-motion'],

          // Lucide icons — isolated so icon updates don't bust app cache
          'vendor-lucide': ['lucide-react'],
        },
      },
    },
  },
})
