// Ejecuta db/schema.sql y, opcionalmente, db/seed.sql.
// Uso: npm run db:init   |   npm run db:seed
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool, checkConnection } from '../src/db.js'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const runSeed = process.argv.includes('--seed')

async function runFile(name) {
  const sql = await readFile(join(root, 'db', name), 'utf8')
  console.log(`[db] Ejecutando db/${name}...`)
  await pool.query(sql)
  console.log(`[db] db/${name} OK`)
}

try {
  const ok = await checkConnection()
  if (!ok) throw new Error('Sin conexion a la base de datos. Revisa DATABASE_URL.')

  await runFile('schema.sql')
  if (runSeed) await runFile('seed.sql')

  console.log('[db] Proceso completado.')
  await pool.end()
} catch (error) {
  console.error('[db] Error:', error.message)
  await pool.end().catch(() => {})
  process.exit(1)
}
