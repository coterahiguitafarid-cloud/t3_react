// Controladores de autenticacion (registro, login, perfil).
import bcrypt from 'bcryptjs'
import { query } from '../db.js'
import { AppError } from '../utils/helpers.js'
import { signToken } from '../utils/jwt.js'
import { signupSchema, loginSchema, updateProfileSchema } from '../schemas.js'

// Convierte la fila de usuario a JSON seguro (sin password_hash).
const mapUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  phone: row.phone,
  createdAt: row.created_at,
})

export async function signup(req, res) {
  const data = signupSchema.parse(req.body)

  // Comprobacion temprana para dar un mensaje claro.
  const { rows: existing } = await query('SELECT 1 FROM users WHERE email = $1', [data.email])
  if (existing.length) throw new AppError('Ya existe una cuenta con ese correo.', 409)

  const passwordHash = await bcrypt.hash(data.password, 10)
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, phone)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, phone, created_at`,
    [data.name, data.email, passwordHash, data.phone || null],
  )

  const user = mapUser(rows[0])
  res.status(201).json({ user, token: signToken(user) })
}

export async function login(req, res) {
  const data = loginSchema.parse(req.body)

  const { rows } = await query(
    'SELECT id, name, email, role, phone, created_at, password_hash FROM users WHERE email = $1',
    [data.email],
  )
  const row = rows[0]
  // Mismo mensaje para email o password erroneo (no revelar cual fallo).
  if (!row || !(await bcrypt.compare(data.password, row.password_hash))) {
    throw new AppError('Correo o contrasena incorrectos.', 401)
  }

  const user = mapUser(row)
  res.json({ user, token: signToken(user) })
}

export async function me(req, res) {
  const { rows } = await query(
    'SELECT id, name, email, role, phone, created_at FROM users WHERE id = $1',
    [req.user.id],
  )
  if (!rows[0]) throw new AppError('Usuario no encontrado.', 404)
  res.json(mapUser(rows[0]))
}

export async function updateProfile(req, res) {
  const data = updateProfileSchema.parse(req.body)
  const { rows } = await query(
    `UPDATE users SET
       name  = COALESCE($1, name),
       phone = COALESCE($2, phone)
     WHERE id = $3
     RETURNING id, name, email, role, phone, created_at`,
    [data.name ?? null, data.phone ?? null, req.user.id],
  )
  if (!rows[0]) throw new AppError('Usuario no encontrado.', 404)
  res.json(mapUser(rows[0]))
}
