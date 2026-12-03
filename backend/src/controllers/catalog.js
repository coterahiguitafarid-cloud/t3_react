// Controladores del catalogo: marcas, categorias y motos.
import { query } from '../db.js'
import { AppError, slugify } from '../utils/helpers.js'
import {
  brandSchema,
  categorySchema,
  createMotoSchema,
  updateMotoSchema,
} from '../schemas.js'

// --- Helpers de serializacion --------------------------------
// Convierte una fila SQL al formato que consume el frontend (camelCase).
function mapMoto(row) {
  if (!row) return null
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandId: row.brand_id,
    categoryId: row.category_id,
    brand: { id: row.brand_id, name: row.brand_name, slug: row.brand_slug },
    category: { id: row.category_id, name: row.category_name, slug: row.category_slug },
    year: row.year,
    // NUMERIC llega como string desde pg: lo pasamos a numero.
    price: Number(row.price),
    engineCc: row.engine_cc,
    powerHp: row.power_hp !== null ? Number(row.power_hp) : null,
    torqueNm: row.torque_nm !== null ? Number(row.torque_nm) : null,
    weightKg: row.weight_kg !== null ? Number(row.weight_kg) : null,
    seatHeightMm: row.seat_height_mm,
    transmission: row.transmission,
    fuelType: row.fuel_type,
    description: row.description,
    imageUrl: row.image_url,
    galleryUrls: row.gallery_urls || [],
    status: row.status,
    featured: row.featured,
    stock: row.stock,
    favoritesCount: row.favorites_count ? Number(row.favorites_count) : 0,
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// SELECT base con joins y conteo de favoritos.
// El LEFT JOIN con favorites usa el $userId para calcular is_favorite.
const MOTO_SELECT = `
  SELECT m.*,
         b.name  AS brand_name,
         b.slug  AS brand_slug,
         c.name  AS category_name,
         c.slug  AS category_slug,
         (SELECT count(*) FROM favorites f2 WHERE f2.moto_id = m.id) AS favorites_count,
         EXISTS (
           SELECT 1 FROM favorites f3
           WHERE f3.moto_id = m.id AND f3.user_id = $1
         ) AS is_favorite
  FROM motorcycles m
  JOIN brands b     ON b.id = m.brand_id
  JOIN categories c ON c.id = m.category_id
`

// Genera un slug unico a partir del nombre (excluye el propio id al editar).
async function uniqueSlug(name, excludeId = null) {
  const base = slugify(name)
  let slug = base
  let i = 1
  // Si existe, prueba base-2, base-3...
  while (true) {
    const { rows } = await query(
      excludeId
        ? 'SELECT 1 FROM motorcycles WHERE slug = $1 AND id <> $2'
        : 'SELECT 1 FROM motorcycles WHERE slug = $1',
      excludeId ? [slug, excludeId] : [slug],
    )
    if (rows.length === 0) return slug
    i += 1
    slug = `${base}-${i}`
  }
}

// Comprueba que marca/categoria existen antes de insertar o actualizar.
async function assertBrandCategory(brandId, categoryId) {
  if (brandId !== undefined && brandId !== null) {
    const { rows } = await query('SELECT 1 FROM brands WHERE id = $1', [brandId])
    if (!rows.length) throw new AppError('Marca no encontrada.', 400)
  }
  if (categoryId !== undefined && categoryId !== null) {
    const { rows } = await query('SELECT 1 FROM categories WHERE id = $1', [categoryId])
    if (!rows.length) throw new AppError('Categoria no encontrada.', 400)
  }
}

// --- Marcas -------------------------------------------------
export async function listBrands(_req, res) {
  const { rows } = await query(`
    SELECT b.*, (SELECT count(*) FROM motorcycles m WHERE m.brand_id = b.id) AS motorcycles_count
    FROM brands b
    ORDER BY b.name ASC
  `)
  res.json(rows.map((b) => ({ ...b, motorcycles_count: Number(b.motorcycles_count) })))
}

export async function createBrand(req, res) {
  const data = brandSchema.parse(req.body)
  const slug = slugify(data.name)
  const { rows } = await query(
    `INSERT INTO brands (name, slug, country, logo_url)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [data.name, slug, data.country || null, data.logoUrl || null],
  )
  res.status(201).json(rows[0])
}

export async function updateBrand(req, res) {
  const data = brandSchema.partial().parse(req.body)
  const { rows } = await query(
    `UPDATE brands SET
       name     = COALESCE($1, name),
       slug     = COALESCE($2, slug),
       country  = COALESCE($3, country),
       logo_url = COALESCE($4, logo_url)
     WHERE id = $5 RETURNING *`,
    [
      data.name ?? null,
      data.name ? slugify(data.name) : null,
      data.country ?? null,
      data.logoUrl ?? null,
      req.params.id,
    ],
  )
  if (!rows[0]) throw new AppError('Marca no encontrada.', 404)
  res.json(rows[0])
}

export async function deleteBrand(req, res) {
  const { rowCount } = await query('DELETE FROM brands WHERE id = $1', [req.params.id])
  if (!rowCount) throw new AppError('Marca no encontrada.', 404)
  res.status(204).end()
}

// --- Categorias ---------------------------------------------
export async function listCategories(_req, res) {
  const { rows } = await query(`
    SELECT c.*, (SELECT count(*) FROM motorcycles m WHERE m.category_id = c.id) AS motorcycles_count
    FROM categories c
    ORDER BY c.name ASC
  `)
  res.json(rows.map((c) => ({ ...c, motorcycles_count: Number(c.motorcycles_count) })))
}

export async function createCategory(req, res) {
  const data = categorySchema.parse(req.body)
  const { rows } = await query(
    `INSERT INTO categories (name, slug, description)
     VALUES ($1, $2, $3) RETURNING *`,
    [data.name, slugify(data.name), data.description || null],
  )
  res.status(201).json(rows[0])
}

export async function updateCategory(req, res) {
  const data = categorySchema.partial().parse(req.body)
  const { rows } = await query(
    `UPDATE categories SET
       name        = COALESCE($1, name),
       slug        = COALESCE($2, slug),
       description = COALESCE($3, description)
     WHERE id = $4 RETURNING *`,
    [
      data.name ?? null,
      data.name ? slugify(data.name) : null,
      data.description ?? null,
      req.params.id,
    ],
  )
  if (!rows[0]) throw new AppError('Categoria no encontrada.', 404)
  res.json(rows[0])
}

export async function deleteCategory(req, res) {
  const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [req.params.id])
  if (!rowCount) throw new AppError('Categoria no encontrada.', 404)
  res.status(204).end()
}

// --- Motos: listado con filtros y paginacion ----------------
export async function listMotos(req, res) {
  const f = req.validatedQuery
  const userId = req.user?.id || null

  // Cada filtro guarda su SQL (con "?") y los valores a enlazar.
  const filters = []
  const addFilter = (sql, ...values) => filters.push({ sql, values })
  if (f.brand) addFilter('b.slug = ?', f.brand)
  if (f.category) addFilter('c.slug = ?', f.category)
  if (f.status) addFilter('m.status = ?', f.status)
  if (f.yearFrom) addFilter('m.year >= ?', f.yearFrom)
  if (f.yearTo) addFilter('m.year <= ?', f.yearTo)
  if (f.priceFrom !== undefined) addFilter('m.price >= ?', f.priceFrom)
  if (f.priceTo !== undefined) addFilter('m.price <= ?', f.priceTo)
  if (f.featured === 'true') addFilter('m.featured = true')
  if (f.featured === 'false') addFilter('m.featured = false')
  if (f.search) {
    const like = `%${f.search}%`
    // Parentesis para que el OR no rompa el resto de condiciones.
    addFilter('(m.name ILIKE ? OR m.description ILIKE ?)', like, like)
  }

  // Genera el WHERE numerando los parametros desde startIndex.
  // startIndex=2 en la consulta principal porque $1 es el userId.
  const buildWhere = (startIndex) => {
    const params = []
    const parts = filters.map(({ sql, values }) => {
      let i = 0
      return sql.replace(/\?/g, () => {
        params.push(values[i])
        i += 1
        return `$${startIndex + params.length - 1}`
      })
    })
    return {
      where: parts.length ? `WHERE ${parts.join(' AND ')}` : '',
      params,
    }
  }

  const orderBy = {
    recent: 'm.created_at DESC',
    price_asc: 'm.price ASC',
    price_desc: 'm.price DESC',
    name: 'm.name ASC',
  }[f.sort]

  const offset = (f.page - 1) * f.limit

  // Consulta principal: $1 = userId, luego filtros, limit y offset.
  const main = buildWhere(2)
  const mainValues = [userId, ...main.params, f.limit, offset]
  const limitIdx = mainValues.length - 1
  const offsetIdx = mainValues.length

  const { rows } = await query(
    `${MOTO_SELECT} ${main.where} ORDER BY ${orderBy} LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    mainValues,
  )

  // Consulta de total: sin userId, los filtros empiezan en $1.
  const count = buildWhere(1)
  const { rows: countRows } = await query(
    `SELECT count(*)::int AS total
     FROM motorcycles m
     JOIN brands b ON b.id = m.brand_id
     JOIN categories c ON c.id = m.category_id
     ${count.where}`,
    count.params,
  )

  const total = countRows[0].total
  res.json({
    data: rows.map(mapMoto),
    pagination: {
      total,
      page: f.page,
      limit: f.limit,
      totalPages: Math.ceil(total / f.limit),
    },
  })
}

// --- Motos: detalle -----------------------------------------
export async function getMoto(req, res) {
  const userId = req.user?.id || null
  const { idOrSlug } = req.params
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug)

  const { rows } = await query(
    `${MOTO_SELECT} WHERE ${isUuid ? 'm.id = $2' : 'm.slug = $2'}`,
    [userId, idOrSlug],
  )
  if (!rows[0]) throw new AppError('Moto no encontrada.', 404)
  res.json(mapMoto(rows[0]))
}

// --- Motos: crear (admin) -----------------------------------
export async function createMoto(req, res) {
  const data = createMotoSchema.parse(req.body)
  await assertBrandCategory(data.brandId, data.categoryId)
  const slug = await uniqueSlug(data.name)

  const { rows } = await query(
    `INSERT INTO motorcycles (
       slug, name, brand_id, category_id, year, price,
       engine_cc, power_hp, torque_nm, weight_kg, seat_height_mm,
       transmission, fuel_type, description, image_url, gallery_urls,
       status, featured, stock
     ) VALUES (
       $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19
     ) RETURNING id`,
    [
      slug, data.name, data.brandId, data.categoryId, data.year, data.price,
      data.engineCc ?? null, data.powerHp ?? null, data.torqueNm ?? null,
      data.weightKg ?? null, data.seatHeightMm ?? null,
      data.transmission ?? null, data.fuelType ?? 'gasolina',
      data.description ?? null, data.imageUrl || null,
      data.galleryUrls ?? [], data.status ?? 'disponible',
      data.featured ?? false, data.stock ?? 1,
    ],
  )

  // Devolvemos el objeto completo con 201.
  req.params.idOrSlug = rows[0].id
  res.status(201)
  return getMoto(req, res)
}

// --- Motos: actualizar (admin) ------------------------------
export async function updateMoto(req, res) {
  const data = updateMotoSchema.parse(req.body)
  await assertBrandCategory(data.brandId, data.categoryId)

  // Solo actualizamos los campos enviados (PATCH real).
  const fields = []
  const values = []
  const set = (column, value) => {
    if (value === undefined) return
    values.push(value)
    fields.push(`${column} = $${values.length}`)
  }

  set('name', data.name)
  if (data.name) {
    values.push(await uniqueSlug(data.name, req.params.id))
    fields.push(`slug = $${values.length}`)
  }
  set('brand_id', data.brandId)
  set('category_id', data.categoryId)
  set('year', data.year)
  set('price', data.price)
  set('engine_cc', data.engineCc)
  set('power_hp', data.powerHp)
  set('torque_nm', data.torqueNm)
  set('weight_kg', data.weightKg)
  set('seat_height_mm', data.seatHeightMm)
  set('transmission', data.transmission)
  set('fuel_type', data.fuelType)
  set('description', data.description)
  set('image_url', data.imageUrl)
  set('gallery_urls', data.galleryUrls)
  set('status', data.status)
  set('featured', data.featured)
  set('stock', data.stock)

  if (fields.length === 0) throw new AppError('No hay campos para actualizar.', 400)

  values.push(req.params.id)
  const { rows } = await query(
    `UPDATE motorcycles SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING id`,
    values,
  )
  if (!rows[0]) throw new AppError('Moto no encontrada.', 404)

  req.params.idOrSlug = rows[0].id
  return getMoto(req, res)
}

// --- Motos: eliminar (admin) --------------------------------
export async function deleteMoto(req, res) {
  const { rowCount } = await query('DELETE FROM motorcycles WHERE id = $1', [req.params.id])
  if (!rowCount) throw new AppError('Moto no encontrada.', 404)
  res.status(204).end()
}
