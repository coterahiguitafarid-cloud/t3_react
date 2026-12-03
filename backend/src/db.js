// Pool de PostgreSQL compartido por toda la app.
// En Neon conviene un pool pequeno y reciclado (serverless friendly).
import pg from 'pg'
import { config } from './config.js'

if (!config.databaseUrl) {
  console.warn('[db] DATABASE_URL no esta definida. Revisa tu archivo .env')
}

const { Pool } = pg

export const pool = new Pool({
  connectionString: config.databaseUrl,
  // Neon exige SSL; en local normalmente no.
  ssl: config.dbSsl ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
})

// Aviso claro si la base de datos cae.
pool.on('error', (err) => {
  console.error('[db] Error inesperado en el pool de PostgreSQL:', err.message)
})

// Helper para no repetir pool.query en cada controlador.
export const query = (text, params = []) => pool.query(text, params)

// Comprueba la conexion al arrancar (no bloquea si falla).
export async function checkConnection() {
  try {
    const { rows } = await query('SELECT now() AS now')
    console.log(`[db] Conectado a PostgreSQL (${new Date(rows[0].now).toISOString()})`)
    return true
  } catch (error) {
    console.error('[db] No se pudo conectar:', error.message)
    return false
  }
}
