import dotenv from 'dotenv'
import pool from './config/database.js'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const MOVIES_PATH = resolve(__dirname, 'src/data/movies.json')

async function populateMovies() {
  try {
    const connection = await pool.getConnection()
    
    // Read movies from JSON file
    const moviesData = JSON.parse(readFileSync(MOVIES_PATH, 'utf-8'))
    console.log(`📂 Loaded ${moviesData.length} movies from JSON file`)
    
    // Clear existing movies
    await connection.query('DELETE FROM movies')
    console.log('🗑️  Cleared existing movies')
    
    // Insert each movie
    let successCount = 0
    for (const movie of moviesData) {
      try {
        await connection.query(
          `INSERT INTO movies (title, year, genre, rating, description, poster, banner, trailer, studio, duration, rated, copyright, formats, languages, audio, isTrending, isLatest, isBluray, isWebdl, downloadLinks, badges) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            movie.title,
            movie.year,
            JSON.stringify(movie.genre),
            movie.rating,
            movie.description,
            movie.poster,
            movie.banner,
            movie.trailer,
            movie.studio,
            movie.duration,
            movie.rated,
            movie.copyright,
            JSON.stringify(movie.formats),
            JSON.stringify(movie.languages),
            JSON.stringify(movie.audio),
            movie.isTrending ? 1 : 0,
            movie.isLatest ? 1 : 0,
            movie.isBluray ? 1 : 0,
            movie.isWebdl ? 1 : 0,
            JSON.stringify(movie.downloadLinks),
            JSON.stringify(movie.badges)
          ]
        )
        successCount++
      } catch (err) {
        console.error(`❌ Error inserting ${movie.title}:`, err.message)
      }
    }
    
    console.log(`✅ ${successCount} movies inserted into database`)
    
    // Verify
    const [movies] = await connection.query('SELECT COUNT(*) as count FROM movies')
    console.log(`📊 Total movies in database: ${movies[0].count}`)
    
    // Show sample
    const [sample] = await connection.query('SELECT title, year, rating FROM movies LIMIT 5')
    console.log('\n📽️  Sample movies:')
    sample.forEach(m => {
      console.log(`  • ${m.title} (${m.year}) - Rating: ${m.rating}`)
    })
    
    connection.release()
  } catch (err) {
    console.error('❌ Population failed:', err.message)
  }
  process.exit(0)
}

populateMovies()
