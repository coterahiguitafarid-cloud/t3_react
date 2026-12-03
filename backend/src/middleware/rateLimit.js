// Rate limit simple en memoria (sin dependencias extra).
// Suficiente para frenar spam basico en auth/contacto.
// En un despliegue grande convendria usar Redis o un servicio dedicado.
export function rateLimit({ windowMs = 15 * 60_000, max = 30 } = {}) {
  const hits = new Map() // ip -> { count, resetAt }

  // Limpia entradas viejas periodicamente para no crecer sin control.
  const cleanup = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key)
    }
  }, windowMs)
  cleanup.unref?.()

  return (req, res, next) => {
    const key = req.ip || 'unknown'
    const now = Date.now()
    const entry = hits.get(key)

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      return next()
    }

    entry.count += 1
    if (entry.count > max) {
      return res.status(429).json({ error: 'Demasiadas solicitudes. Intenta mas tarde.' })
    }
    return next()
  }
}
