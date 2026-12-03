// Rutas de cotizaciones y contacto.
import { Router } from 'express'
import { asyncHandler } from '../utils/helpers.js'
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js'
import {
  createContactMessage,
  createQuote,
  listContactMessages,
  listQuotes,
  updateQuoteStatus,
} from '../controllers/messages.js'

export const quotesRouter = Router()
// Crear: publico, pero si hay token se asocia al usuario.
quotesRouter.post('/', optionalAuth, asyncHandler(createQuote))
// Listar: login (admin ve todas, usuario las suyas).
quotesRouter.get('/', requireAuth, asyncHandler(listQuotes))
// Cambiar estado: solo admin.
quotesRouter.patch('/:id/status', requireAdmin, asyncHandler(updateQuoteStatus))

export const contactRouter = Router()
contactRouter.post('/', asyncHandler(createContactMessage))
contactRouter.get('/', requireAdmin, asyncHandler(listContactMessages))
