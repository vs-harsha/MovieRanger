import dotenv from 'dotenv'
import pool from './config/database.js'

dotenv.config()

async function verify() {
  try {
    const conn = await pool.getConnection()
    
    // Get all movies
    const [movies] = await conn.query('SELECT id, title, year, rating FROM movies ORDER BY year DESC')
    
    console.log('\n✅ Movies Table Verified!\n')
    console.log('📊 All Movies in Database:\n')
    
    movies.forEach(m => {
      const title = m.title.padEnd(30)
      const year = m.year.toString()
      const rating = m.rating || 'N/A'
      console.log(`  ID: ${m.id.toString().padEnd(2)} | ${title} (${year}) | Rating: ${rating}`)
    })
    
    // Get table stats
    const [stats] = await conn.query(`
      SELECT 
        COUNT(*) as total_movies,
        SUM(CASE WHEN isTrending = 1 THEN 1 ELSE 0 END) as trending,
        SUM(CASE WHEN isLatest = 1 THEN 1 ELSE 0 END) as latest,
        SUM(CASE WHEN isBluray = 1 THEN 1 ELSE 0 END) as bluray,
        SUM(CASE WHEN isWebdl = 1 THEN 1 ELSE 0 END) as webdl
      FROM movies
    `)
    
    console.log(`\n✅ Total: ${movies.length} movies stored in database`)
    console.log('\n📊 Movie Category Stats:')
    console.log(`  • Trending: ${stats[0].trending || 0}`)
    console.log(`  • Latest: ${stats[0].latest || 0}`)
    console.log(`  • Blu-ray: ${stats[0].bluray || 0}`)
    console.log(`  • Web-DL: ${stats[0].webdl || 0}`)
    
    conn.release()
  } catch(e) { 
    console.error('❌ Error:', e.message) 
  }
  process.exit(0)
}

verify()
