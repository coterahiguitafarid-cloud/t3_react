// Error de aplicacion con codigo HTTP y detalles de validacion opcionales.
export class AppError extends Error {
  constructor(message, status = 400, details = null) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.details = details
  }
}

// Envuelve handlers async para que Express 5 no se quede colgado.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next)

// Normaliza un texto a slug (ej: "CBR 1000 RR" -> "cbr-1000-rr").
export const slugify = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
