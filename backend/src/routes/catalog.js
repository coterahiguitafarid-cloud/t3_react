// Rutas del catalogo: marcas, categorias y motos.
// Lectura publica; escritura solo para admin.
import { Router } from 'express'
import { asyncHandler } from '../utils/helpers.js'
import { optionalAuth, requireAdmin } from '../middleware/auth.js'
import { listMotosSchema } from '../schemas.js'
import {
  createBrand,
  createCategory,
  createMoto,
  deleteBrand,
  deleteCategory,
  deleteMoto,
  getMoto,
  listBrands,
  listCategories,
  listMotos,
  updateBrand,
  updateCategory,
  updateMoto,
} from '../controllers/catalog.js'

// Middleware que valida y normaliza los query params del listado.
const validateListQuery = (req, _res, next) => {
  try {
    req.validatedQuery = listMotosSchema.parse(req.query)
    next()
  } catch (err) {
    next(err)
  }
}

// --- Marcas: /api/brands ------------------------------------
export const brandsRouter = Router()
brandsRouter.get('/', asyncHandler(listBrands))
brandsRouter.post('/', requireAdmin, asyncHandler(createBrand))
brandsRouter.put('/:id', requireAdmin, asyncHandler(updateBrand))
brandsRouter.delete('/:id', requireAdmin, asyncHandler(deleteBrand))

// --- Categorias: /api/categories ----------------------------
export const categoriesRouter = Router()
categoriesRouter.get('/', asyncHandler(listCategories))
categoriesRouter.post('/', requireAdmin, asyncHandler(createCategory))
categoriesRouter.put('/:id', requireAdmin, asyncHandler(updateCategory))
categoriesRouter.delete('/:id', requireAdmin, asyncHandler(deleteCategory))

// --- Motos: /api/motorcycles --------------------------------
export const motorcyclesRouter = Router()
motorcyclesRouter.get('/', optionalAuth, validateListQuery, asyncHandler(listMotos))
motorcyclesRouter.get('/:idOrSlug', optionalAuth, asyncHandler(getMoto))
motorcyclesRouter.post('/', requireAdmin, asyncHandler(createMoto))
motorcyclesRouter.patch('/:id', requireAdmin, asyncHandler(updateMoto))
motorcyclesRouter.delete('/:id', requireAdmin, asyncHandler(deleteMoto))
