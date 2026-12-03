// Rutas de autenticacion.
import { Router } from 'express'
import { asyncHandler } from '../utils/helpers.js'
import { requireAuth } from '../middleware/auth.js'
import { login, me, signup, updateProfile } from '../controllers/auth.js'

const router = Router()

router.post('/signup', asyncHandler(signup))
router.post('/login', asyncHandler(login))
router.get('/me', requireAuth, asyncHandler(me))
router.patch('/me', requireAuth, asyncHandler(updateProfile))

export default router
