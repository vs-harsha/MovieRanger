import dotenv from 'dotenv'
import pool from './config/database.js'

dotenv.config()

async function initTables() {
  try {
    const connection = await pool.getConnection()
    
    console.log('🗄️  Initializing database tables...\n')
    
    // Create users table
    console.log('Creating users table...')
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        fullName VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)
    console.log('✅ users table ready\n')

    // Create movies table
    console.log('Creating movies table...')
    await connection.query(`
      CREATE TABLE IF NOT EXISTS movies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        year INT NOT NULL,
        genre JSON,
        rating DECIMAL(3,1),
        description LONGTEXT,
        poster VARCHAR(500),
        banner VARCHAR(500),
        trailer VARCHAR(100),
        studio VARCHAR(100),
        duration VARCHAR(50),
        rated VARCHAR(100),
        copyright TEXT,
        formats JSON,
        languages JSON,
        audio JSON,
        isTrending BOOLEAN DEFAULT FALSE,
        isLatest BOOLEAN DEFAULT FALSE,
        isBluray BOOLEAN DEFAULT FALSE,
        isWebdl BOOLEAN DEFAULT FALSE,
        downloadLinks JSON,
        badges JSON,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_title_year (title, year),
        INDEX idx_trending (isTrending),
        INDEX idx_latest (isLatest),
        INDEX idx_bluray (isBluray),
        INDEX idx_webdl (isWebdl),
        INDEX idx_year (year),
        INDEX idx_title (title)
      )
    `)
    console.log('✅ movies table ready\n')

    // Verify tables
    const [tables] = await connection.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'movieRanger'`
    )
    
    console.log('✅ Database initialized successfully!')
    console.log(`📊 Created tables: ${tables.map(t => t.TABLE_NAME).join(', ')}\n`)
    
    connection.release()
  } catch (err) {
    console.error('❌ Initialization error:', err.message)
  }
  process.exit(0)
}

initTables()
