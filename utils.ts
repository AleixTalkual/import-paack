import { mkdir, readFile, writeFile } from 'fs/promises'
import { existsSync } from 'fs'

/**
 * Create directory if it doesn't exist
 */
export async function createDirectoryIfNotExists(path: string): Promise<void> {
  if (!existsSync(path)) {
    await mkdir(path, { recursive: true })
  }
}

/**
 * Escape SQL string to prevent SQL injection
 */
export function escapeSQLString(str: string): string {
  if (!str) return ''
  return str.replace(/'/g, "''")
}

/**
 * Import JSON from file
 */
export async function importJSONFromFile<T>(path: string): Promise<T> {
  const content = await readFile(path, 'utf-8')
  return JSON.parse(content) as T
}

/**
 * Write JSON to file
 */
export async function writeJSONToFile(path: string, content: string): Promise<void> {
  await writeFile(path, content, 'utf-8')
}
