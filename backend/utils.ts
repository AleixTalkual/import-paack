import { mkdir, readFile, writeFile, rm } from 'fs/promises'
import { existsSync } from 'fs'

/**
 * Get current date in YYYY-MM-DD format
 */
export function getCurrentDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Create directory if it doesn't exist (clears existing directory first)
 */
export async function createDirectoryIfNotExists(path: string, clearExisting: boolean = false): Promise<void> {
  if (existsSync(path)) {
    if (clearExisting) {
      await rm(path, { recursive: true, force: true })
    }
  }
  await mkdir(path, { recursive: true })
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
 * Import JSON from file, returning default value if file doesn't exist
 */
export async function importJSONFromFileOrDefault<T>(path: string, defaultValue: T, logger?: { info: (msg: string) => void }): Promise<T> {
  if (!existsSync(path)) {
    logger?.info(`File not found: ${path}, using default value`)
    return defaultValue
  }
  const content = await readFile(path, 'utf-8')
  return JSON.parse(content) as T
}

/**
 * Write JSON to file
 */
export async function writeJSONToFile(path: string, content: string): Promise<void> {
  await writeFile(path, content, 'utf-8')
}
