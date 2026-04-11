import { neon } from '@neondatabase/serverless'

const POSTGRES_URL = process.env.NEON_DATABASE_URL || ''

export const sql = neon(POSTGRES_URL)

// Helper to map snake_case to camelCase and handle frontend specific $id map
export function mapFromSnakeToCamel<T>(row: Record<string, any>): T {
  const result: Record<string, any> = {}
  
  for (const key in row) {
    if (key === 'id') {
      result['$id'] = row[key]
    } else if (key === 'created_at') {
      result['$createdAt'] = row[key] instanceof Date ? row[key].toISOString() : row[key]
    } else if (key === 'updated_at') {
      result['$updatedAt'] = row[key] instanceof Date ? row[key].toISOString() : row[key]
    } else {
      // snake to camel case
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase())
      result[camelKey] = row[key]
    }
  }

  return result as T
}
