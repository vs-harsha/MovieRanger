import dotenv from 'dotenv'
import pool from './config/database.js'

// Load environment variables
dotenv.config()

async function testConnection() {
  try {
    const connection = await pool.getConnection()
    console.log('✅ MySQL Connected Successfully!')
    
    // Query all users
    const [users] = await connection.query('SELECT * FROM users')
    console.log('📊 Users in database:', users.length)
    console.log('\nRegistered Users:')
    users.forEach(user => {
      console.log(`  • ${user.username} (${user.email})`)
    })
    
    connection.release()
  } catch (err) {
    console.error('❌ Connection failed:', err.message)
  }
  process.exit(0)
}

testConnection()
