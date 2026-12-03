// Firma y verificacion de tokens JWT.
import jwt from 'jsonwebtoken'
import { config } from '../config.js'

// Solo metemos datos publicos del usuario en el token.
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  )
}

export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret)
}
