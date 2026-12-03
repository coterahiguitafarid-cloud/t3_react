// Controladores de cotizaciones (leads de compra) y contacto.
import { query } from '../db.js'
import { AppError } from '../utils/helpers.js'
import { quoteSchema, quoteStatusSchema, contactSchema } from '../schemas.js'

// POST /api/quotes -> cualquier visitante puede pedir una cotizacion.
export async function createQuote(req, res) {
  const data = quoteSchema.parse(req.body)

  // Si viene motoId, comprobamos que exista.
  if (data.motoId) {
    const { rows } = await query('SELECT 1 FROM motorcycles WHERE id = $1', [data.motoId])
    if (!rows.length) throw new AppError('La moto indicada no existe.', 404)
  }

  const { rows } = await query(
    `INSERT INTO quotes (moto_id, user_id, name, email, phone, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, moto_id, name, email, phone, message, status, created_at`,
    [
      data.motoId || null,
      req.user?.id || null,
      data.name,
      data.email,
      data.phone || null,
      data.message || null,
    ],
  )

  res.status(201).json({
    message: 'Solicitud recibida. Te contactaremos pronto.',
    quote: rows[0],
  })
}

// GET /api/quotes -> admin ve todas; usuario ve las suyas.
export async function listQuotes(req, res) {
  const isAdmin = req.user.role === 'admin'
  const { rows } = await query(
    `SELECT q.*, m.name AS moto_name, m.slug AS moto_slug
     FROM quotes q
     LEFT JOIN motorcycles m ON m.id = q.moto_id
     ${isAdmin ? '' : 'WHERE q.user_id = $1'}
     ORDER BY q.created_at DESC`,
    isAdmin ? [] : [req.user.id],
  )
  res.json(
    rows.map((q) => ({
      id: q.id,
      motoId: q.moto_id,
      motoName: q.moto_name,
      motoSlug: q.moto_slug,
      name: q.name,
      email: q.email,
      phone: q.phone,
      message: q.message,
      status: q.status,
      createdAt: q.created_at,
    })),
  )
}

// PATCH /api/quotes/:id/status -> solo admin cambia el estado.
export async function updateQuoteStatus(req, res) {
  const { status } = quoteStatusSchema.parse(req.body)
  const { rows } = await query(
    'UPDATE quotes SET status = $1 WHERE id = $2 RETURNING id, status, updated_at',
    [status, req.params.id],
  )
  if (!rows[0]) throw new AppError('Cotizacion no encontrada.', 404)
  res.json(rows[0])
}

// POST /api/contact -> formulario de contacto publico.
export async function createContactMessage(req, res) {
  const data = contactSchema.parse(req.body)
  const { rows } = await query(
    `INSERT INTO contact_messages (name, email, subject, message)
     VALUES ($1, $2, $3, $4)
     RETURNING id, created_at`,
    [data.name, data.email, data.subject || null, data.message],
  )
  res.status(201).json({
    message: 'Mensaje enviado. Te responderemos pronto.',
    id: rows[0].id,
  })
}

// GET /api/contact -> admin lista los mensajes.
export async function listContactMessages(_req, res) {
  const { rows } = await query(
    'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200',
  )
  res.json(rows)
}
