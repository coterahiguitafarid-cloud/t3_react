// Configuracion de la app Express (sin escuchar el puerto).
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { rateLimit } from './middleware/rateLimit.js'
import authRouter from './routes/auth.js'
import favoritesRouter from './routes/favorites.js'
import { brandsRouter, categoriesRouter, motorcyclesRouter } from './routes/catalog.js'
import { contactRouter, quotesRouter } from './routes/messages.js'

const app = express()

// Render/Vercel estan detras de un proxy: confia en el primer salto
// para que req.ip sea la IP real del cliente (rate limit correcto).
app.set('trust proxy', 1)

// Seguridad basica de cabeceras.
app.use(helmet())
app.disable('x-powered-by')

// CORS: permite el frontend local y el desplegado en Vercel.
app.use(
  cors({
    origin: config.corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: config.corsOrigins !== '*',
  }),
)

// JSON limitado para evitar payloads gigantes.
app.use(express.json({ limit: '1mb' }))

// Log muy simple en desarrollo.
if (!config.isProduction) {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.originalUrl}`)
    next()
  })
}

// Ruta de salud (util para Render/Railway y para probar la conexion).
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'motora-api', env: config.env })
})

// Registro de rutas de la API.
app.use('/api/auth', rateLimit({ max: 20 }), authRouter)
app.use('/api/brands', brandsRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/motorcycles', motorcyclesRouter)
app.use('/api/favorites', favoritesRouter)
app.use('/api/quotes', rateLimit({ max: 30 }), quotesRouter)
app.use('/api/contact', rateLimit({ max: 15 }), contactRouter)

// 404 y manejo central de errores (siempre al final).
app.use(notFoundHandler)
app.use(errorHandler)

export default app
