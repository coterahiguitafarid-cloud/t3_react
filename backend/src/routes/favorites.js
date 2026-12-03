// Rutas de favoritos (todas requieren login).
import { Router } from 'express'
import { asyncHandler } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favorites.js'

const router = Router()

router.use(requireAuth)
router.get('/', asyncHandler(listFavorites))
router.post('/:motoId', asyncHandler(addFavorite))
router.delete('/:motoId', asyncHandler(removeFavorite))

export default router
