import { Pool } from '@neondatabase/serverless'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { config } from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Ensure env vars are loaded
config()

const POSTGRES_URL = process.env.NEON_DATABASE_URL

if (!POSTGRES_URL) {
  console.error('Missing POSTGRES_URL environment variable.')
  process.exit(1)
}

const pool = new Pool({ connectionString: POSTGRES_URL })

async function initializeDb() {
  try {
    const schemaPath = path.resolve(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf-8')
    console.log('Running schema setup...')
    
    // Execute the schema sequentially
    const queries = schema
      .split(';')
      .filter((q) => q.trim().length > 0)
    
    for (const query of queries) {
      await pool.query(query)
    }

    console.log('Database initialized successfully.')
  } catch (error) {
    console.error('Error initializing database:', error)
  } finally {
    await pool.end()
  }
}

initializeDb()
