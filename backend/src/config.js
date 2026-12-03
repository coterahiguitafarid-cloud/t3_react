// Carga .env y centraliza la configuracion de la API.
import 'dotenv/config'

const toBool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase())
}

const parseOrigins = (value) => {
  if (!value || value.trim() === '*') return '*'
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,

  // Neon (o cualquier PostgreSQL). En Neon la URL incluye sslmode=require.
  databaseUrl: process.env.DATABASE_URL || '',

  // JWT para proteger rutas privadas (favoritos, perfil, admin).
  jwtSecret: process.env.JWT_SECRET || 'cambia-este-secreto-en-produccion',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Origenes permitidos por CORS (coma-separados) o '*' en desarrollo.
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN) || '*',

  // SSL: Neon lo necesita. Se activa por defecto salvo en localhost.
  dbSsl: process.env.DB_SSL !== undefined
    ? toBool(process.env.DB_SSL)
    : !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || ''),

  isProduction: (process.env.NODE_ENV || 'development') === 'production',
}
