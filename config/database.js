import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

// Load environment variables first
dotenv.config()

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD !== undefined ? process.env.MYSQL_PASSWORD : '',
  database: process.env.MYSQL_DATABASE || 'movieRanger',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})

// Initialize database and create tables
export async function initializeDatabase() {
  try {
    const connection = await pool.getConnection()
    
    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        fullName VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        isVerified BOOLEAN DEFAULT FALSE,
        otp VARCHAR(10) DEFAULT NULL,
        otpExpires DATETIME DEFAULT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Add new columns if they don't exist (for existing tables)
    const columnsToAdd = [
      { name: 'isVerified', sql: 'ADD COLUMN isVerified BOOLEAN DEFAULT FALSE' },
      { name: 'otp', sql: 'ADD COLUMN otp VARCHAR(10) DEFAULT NULL' },
      { name: 'otpExpires', sql: 'ADD COLUMN otpExpires DATETIME DEFAULT NULL' }
    ]
    for (const col of columnsToAdd) {
      try {
        const [cols] = await connection.query(
          `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = ?`,
          [process.env.MYSQL_DATABASE || 'movieRanger', col.name]
        )
        if (cols.length === 0) {
          await connection.query(`ALTER TABLE users ${col.sql}`)
          console.log(`  ✅ Added column: ${col.name}`)
        }
      } catch (e) { /* column may already exist */ }
    }

    // Create movies table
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
    
    connection.release()
    console.log('✅ MySQL database and tables initialized')
  } catch (err) {
    console.error('❌ Database initialization error:', err)
    throw err
  }
}

export default pool
