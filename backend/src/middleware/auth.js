// Middlewares de autenticacion y autorizacion.
import { AppError } from '../utils/helpers.js'
import { verifyToken } from '../utils/jwt.js'

// Lee "Authorization: Bearer <token>" y valida el token.
// No falla si no hay token: solo rellena req.user cuando existe.
export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme === 'Bearer' && token) {
    try {
      const payload = verifyToken(token)
      req.user = { id: payload.sub, email: payload.email, role: payload.role }
    } catch {
      req.user = null // token invalido/expirado -> se trata como anonimo
    }
  }

  return next()
}

// Exige usuario autenticado (401 si no hay token valido).
export function requireAuth(req, _res, next) {
  optionalAuth(req, _res, () => {
    if (!req.user) return next(new AppError('Debes iniciar sesion para continuar.', 401))
    return next()
  })
}

// Exige rol admin (403 si el usuario no es admin).
export function requireAdmin(req, _res, next) {
  requireAuth(req, _res, () => {
    if (req.user?.role !== 'admin') {
      return next(new AppError('Acceso restringido a administradores.', 403))
    }
    return next()
  })
}
