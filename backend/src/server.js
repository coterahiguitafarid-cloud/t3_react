// Punto de entrada: comprueba la BD y levanta el servidor.
import app from './app.js'
import { config } from './config.js'
import { checkConnection } from './db.js'

// En produccion no arrancamos con el secreto por defecto.
if (config.isProduction && config.jwtSecret === 'cambia-este-secreto-en-produccion') {
  console.error('[api] JWT_SECRET no esta definido. Configura un secreto seguro.')
  process.exit(1)
}

const server = app.listen(config.port, () => {
  console.log(`[api] Motora API escuchando en http://localhost:${config.port}`)
  console.log(`[api] CORS permitido para: ${JSON.stringify(config.corsOrigins)}`)
})

// Arranque asincrono para avisar si Neon no responde.
checkConnection().then((ok) => {
  if (!ok) {
    console.warn('[api] El servidor sigue arriba, pero revisa DATABASE_URL / SSL.')
  }
})

// Cierre ordenado para evitar conexiones zombie.
const shutdown = () => {
  console.log('[api] Cerrando servidor...')
  server.close(() => process.exit(0))
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
