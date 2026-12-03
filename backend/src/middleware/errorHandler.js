// Middlewares globales de errores y 404.
import { ZodError } from 'zod'
import { AppError } from '../utils/helpers.js'
import { config } from '../config.js'

// Convierte cualquier error en una respuesta JSON consistente.
export function errorHandler(err, _req, res, _next) {
  // Errores de validacion de Zod -> 422 con lista de campos.
  if (err instanceof ZodError) {
    return res.status(422).json({
      error: 'Datos invalidos.',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
  }

  // Errores controlados de la app.
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, details: err.details })
  }

  // Errores conocidos de PostgreSQL (ej: email duplicado).
  if (err.code === '23505') {
    return res.status(409).json({ error: 'El recurso ya existe.' })
  }
  if (err.code === '23503') {
    return res.status(409).json({ error: 'El recurso esta en uso y no se puede eliminar.' })
  }
  if (err.code === '22P02') {
    return res.status(400).json({ error: 'Identificador invalido.' })
  }

  // Error inesperado.
  console.error('[error]', err)
  return res.status(500).json({
    error: 'Error interno del servidor.',
    ...(config.isProduction ? {} : { detail: err.message }),
  })
}

// 404 para rutas no registradas.
export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.' })
}
