// Esquemas de validacion con Zod.
// Se usan en las rutas antes de tocar la base de datos.
import { z } from 'zod'

// Convierte "" (query string vacio) en undefined antes de validar.
const emptyToUndefined = (value) => (value === '' ? undefined : value)
const optionalInt = z.preprocess(emptyToUndefined, z.coerce.number().int().optional())
const optionalNumber = z.preprocess(emptyToUndefined, z.coerce.number().optional())

export const motoStatus = z.enum(['disponible', 'reservada', 'vendida', 'proximamente'])
export const fuelType = z.enum(['gasolina', 'electrica', 'hibrida'])

// --- Auth ----------------------------------------------------
export const signupSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(80),
  email: z.string().trim().toLowerCase().email('Correo invalido.'),
  password: z.string().min(6, 'La contrasena debe tener al menos 6 caracteres.').max(100),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo invalido.'),
  password: z.string().min(1, 'La contrasena es obligatoria.'),
})

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
})

// --- Marcas / categorias ------------------------------------
export const brandSchema = z.object({
  name: z.string().trim().min(1).max(80),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  logoUrl: z.string().trim().url('URL invalida.').optional().or(z.literal('')),
})

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional().or(z.literal('')),
})

// --- Motos ---------------------------------------------------
// Los ids de marca/categoria llegan como numero.
const motoBase = {
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(120),
  brandId: z.coerce.number().int().positive('Marca invalida.'),
  categoryId: z.coerce.number().int().positive('Categoria invalida.'),
  year: z.coerce.number().int().min(1950).max(2100),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo.'),
  engineCc: z.coerce.number().int().positive().optional().nullable(),
  powerHp: z.coerce.number().min(0).optional().nullable(),
  torqueNm: z.coerce.number().min(0).optional().nullable(),
  weightKg: z.coerce.number().positive().optional().nullable(),
  seatHeightMm: z.coerce.number().int().positive().optional().nullable(),
  transmission: z.string().trim().max(60).optional().nullable(),
  fuelType: fuelType.optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  imageUrl: z.string().trim().url('URL de imagen invalida.').optional().nullable().or(z.literal('')),
  galleryUrls: z.array(z.string().url()).max(12).optional(),
  status: motoStatus.optional(),
  featured: z.coerce.boolean().optional(),
  stock: z.coerce.number().int().min(0).optional(),
}

export const createMotoSchema = z.object(motoBase)
// En update todo es opcional (PATCH).
export const updateMotoSchema = z.object(motoBase).partial()

// Filtros del listado (query params).
export const listMotosSchema = z.object({
  brand: z.preprocess(emptyToUndefined, z.string().trim().optional()),        // slug
  category: z.preprocess(emptyToUndefined, z.string().trim().optional()),     // slug
  status: z.preprocess(emptyToUndefined, motoStatus.optional()),
  search: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
  yearFrom: optionalInt,
  yearTo: optionalInt,
  priceFrom: optionalNumber,
  priceTo: optionalNumber,
  featured: z.preprocess(emptyToUndefined, z.enum(['true', 'false']).optional()),
  sort: z.preprocess(emptyToUndefined, z.enum(['recent', 'price_asc', 'price_desc', 'name']).default('recent')),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(12)),
})

// --- Cotizaciones / contacto --------------------------------
export const quoteSchema = z.object({
  motoId: z.string().uuid('Moto invalida.').optional().nullable(),
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(80),
  email: z.string().trim().toLowerCase().email('Correo invalido.'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  message: z.string().trim().max(1000).optional().or(z.literal('')),
})

export const quoteStatusSchema = z.object({
  status: z.enum(['pendiente', 'contactada', 'cerrada', 'cancelada']),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(80),
  email: z.string().trim().toLowerCase().email('Correo invalido.'),
  subject: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().min(5, 'El mensaje es demasiado corto.').max(2000),
})
