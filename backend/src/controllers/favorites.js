// Controladores de favoritos (requieren login).
import { query } from '../db.js'

// GET /api/favorites -> motos guardadas por el usuario.
export async function listFavorites(req, res) {
  const { rows } = await query(
    `SELECT m.id, m.slug, m.name, m.price, m.image_url, m.year, m.status,
            b.name AS brand_name, c.name AS category_name,
            f.created_at AS saved_at
     FROM favorites f
     JOIN motorcycles m ON m.id = f.moto_id
     JOIN brands b      ON b.id = m.brand_id
     JOIN categories c  ON c.id = m.category_id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC`,
    [req.user.id],
  )

  res.json(
    rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      price: Number(row.price),
      imageUrl: row.image_url,
      year: row.year,
      status: row.status,
      brand: row.brand_name,
      category: row.category_name,
      savedAt: row.saved_at,
    })),
  )
}

// POST /api/favorites/:motoId -> guardar moto.
export async function addFavorite(req, res) {
  // ON CONFLICT evita error si ya estaba guardada (idempotente).
  const { rowCount } = await query(
    `INSERT INTO favorites (user_id, moto_id)
     SELECT $1, id FROM motorcycles WHERE id = $2
     ON CONFLICT DO NOTHING`,
    [req.user.id, req.params.motoId],
  )

  // rowCount 0 puede ser porque ya existia o porque la moto no existe.
  const { rows } = await query('SELECT 1 FROM motorcycles WHERE id = $1', [req.params.motoId])
  if (!rows.length) return res.status(404).json({ error: 'Moto no encontrada.' })

  res.status(rowCount ? 201 : 200).json({ ok: true })
}

// DELETE /api/favorites/:motoId -> quitar de favoritos.
export async function removeFavorite(req, res) {
  await query('DELETE FROM favorites WHERE user_id = $1 AND moto_id = $2', [
    req.user.id,
    req.params.motoId,
  ])
  res.status(204).end()
}
