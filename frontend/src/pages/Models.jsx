import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Pagination from '@mui/material/Pagination'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Snackbar from '@mui/material/Snackbar'
import MotorcycleCard from '../features/motorcycles/MotorcycleCard.jsx'
import { api } from '../shared/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

const PAGE_SIZE = 9

export default function Models() {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  const [motos, setMotos] = useState([])
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, page: 1 })
  const [brands, setBrands] = useState([])
  const [categories, setCategories] = useState([])
  const [favorites, setFavorites] = useState(new Set())

  const [filters, setFilters] = useState({
    search: '',
    brand: '',
    category: '',
    status: '',
    sort: 'recent',
    page: 1,
  })
  // El texto se escribe libremente y se aplica con un pequeno retardo
  // para no lanzar una peticion por cada tecla.
  const [searchInput, setSearchInput] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput, page: 1 },
      )
    }, 350)
    return () => clearTimeout(timer)
  }, [searchInput])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)
  const [quoteMoto, setQuoteMoto] = useState(null)
  const [quoteForm, setQuoteForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [quoteSending, setQuoteSending] = useState(false)
  const [toast, setToast] = useState('')

  // Marcas y categorias para los filtros (una sola vez).
  useEffect(() => {
    Promise.all([api.getBrands(), api.getCategories()])
      .then(([b, c]) => {
        setBrands(b)
        setCategories(c)
      })
      .catch(() => setError('No se pudieron cargar los filtros.'))
  }, [])

  // Favoritos del usuario (solo si hay sesion).
  useEffect(() => {
    if (!isAuthenticated) {
      setFavorites(new Set())
      return
    }
    api
      .getFavorites()
      .then((list) => setFavorites(new Set(list.map((m) => m.id))))
      .catch(() => {})
  }, [isAuthenticated])

  // Carga el catalogo cada vez que cambian los filtros.
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    api
      .getMotos({ ...filters, limit: PAGE_SIZE })
      .then((res) => {
        if (!active) return
        setMotos(res.data)
        setPagination(res.pagination)
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [filters])

  const updateFilter = (patch) =>
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }))

  const toggleFavorite = async (moto) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/modelos' } } })
      return
    }
    const isFav = favorites.has(moto.id)
    // Optimista: actualiza UI antes de la respuesta.
    setFavorites((prev) => {
      const next = new Set(prev)
      if (isFav) next.delete(moto.id)
      else next.add(moto.id)
      return next
    })
    try {
      if (isFav) await api.removeFavorite(moto.id)
      else await api.addFavorite(moto.id)
      setToast(isFav ? 'Quitado de favoritos.' : 'Guardado en favoritos.')
    } catch (err) {
      // Revierte si falla.
      setFavorites((prev) => {
        const next = new Set(prev)
        if (isFav) next.add(moto.id)
        else next.delete(moto.id)
        return next
      })
      setToast(err.message)
    }
  }

  const openQuote = (moto) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/modelos' } } })
      return
    }
    // Rellena los datos del usuario si el formulario esta vacio.
    setQuoteForm((prev) => ({
      name: prev.name || user?.name || '',
      email: prev.email || user?.email || '',
      phone: prev.phone || user?.phone || '',
      message: prev.message,
    }))
    setQuoteMoto(moto)
  }

  const sendQuote = async (e) => {
    e.preventDefault()
    setQuoteSending(true)
    try {
      await api.createQuote({ ...quoteForm, motoId: quoteMoto?.id })
      setQuoteMoto(null)
      setQuoteForm({ name: '', email: '', phone: '', message: '' })
      setToast('Solicitud enviada. Te contactaremos pronto.')
    } catch (err) {
      setToast(err.message)
    } finally {
      setQuoteSending(false)
    }
  }

  const categoryChips = useMemo(
    () => [{ id: 'all', slug: '', name: 'Todas' }, ...categories],
    [categories],
  )

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={1} sx={{ mb: 4 }}>
        <Typography variant="overline" color="primary.light" fontWeight={700} letterSpacing={2}>
          Catálogo
        </Typography>
        <Typography variant="h3" fontWeight={800}>
          Encuentra tu máquina
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 600 }}>
          {pagination.total} modelos disponibles. Filtra por marca, familia o presupuesto.
        </Typography>
      </Stack>

      {/* Filtros */}
      <Stack spacing={2} sx={{ mb: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Buscar"
            size="small"
            fullWidth
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <TextField
            select
            label="Marca"
            size="small"
            value={filters.brand}
            onChange={(e) => updateFilter({ brand: e.target.value })}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Todas</MenuItem>
            {brands.map((b) => (
              <MenuItem key={b.id} value={b.slug}>
                {b.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Orden"
            size="small"
            value={filters.sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="recent">Más recientes</MenuItem>
            <MenuItem value="price_asc">Precio: menor</MenuItem>
            <MenuItem value="price_desc">Precio: mayor</MenuItem>
            <MenuItem value="name">Nombre A-Z</MenuItem>
          </TextField>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          {categoryChips.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              clickable
              color={filters.category === c.slug ? 'primary' : 'default'}
              variant={filters.category === c.slug ? 'filled' : 'outlined'}
              onClick={() => updateFilter({ category: c.slug })}
            />
          ))}
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      ) : motos.length === 0 ? (
        <Alert severity="info">No hay motos que coincidan con los filtros.</Alert>
      ) : (
        <Grid container spacing={3}>
          {motos.map((moto) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={moto.id}>
              <MotorcycleCard
                moto={moto}
                isFavorite={favorites.has(moto.id)}
                onToggleFavorite={toggleFavorite}
                onQuote={openQuote}
                onOpenDetail={setDetail}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {pagination.totalPages > 1 && (
        <Stack sx={{ alignItems: 'center', mt: 5 }}>
          <Pagination
            page={filters.page}
            count={pagination.totalPages}
            color="primary"
            onChange={(_e, page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </Stack>
      )}

      {/* Dialog: detalle tecnico */}
      <Dialog open={!!detail} onClose={() => setDetail(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{detail?.name}</DialogTitle>
        <DialogContent dividers>
          {detail && (
            <Stack spacing={1.5}>
              <Typography color="text.secondary">{detail.description}</Typography>
              {[
                ['Marca', detail.brand?.name],
                ['Categoría', detail.category?.name],
                ['Año', detail.year],
                ['Precio', `${detail.price.toLocaleString('es-ES')} €`],
                ['Cilindraje', detail.engineCc ? `${detail.engineCc} cc` : '—'],
                ['Potencia', detail.powerHp ? `${detail.powerHp} HP` : '—'],
                ['Par motor', detail.torqueNm ? `${detail.torqueNm} Nm` : '—'],
                ['Peso', detail.weightKg ? `${detail.weightKg} kg` : '—'],
                ['Altura de asiento', detail.seatHeightMm ? `${detail.seatHeightMm} mm` : '—'],
                ['Transmisión', detail.transmission || '—'],
                ['Combustible', detail.fuelType],
                ['Estado', detail.status],
                ['Stock', detail.stock],
              ].map(([label, value]) => (
                <Stack key={label} direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography color="text.secondary">{label}</Typography>
                  <Typography fontWeight={600}>{value}</Typography>
                </Stack>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetail(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: cotizacion */}
      <Dialog open={!!quoteMoto} onClose={() => setQuoteMoto(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Cotizar {quoteMoto?.name}</DialogTitle>
        <Box component="form" onSubmit={sendQuote}>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="Nombre"
                required
                value={quoteForm.name}
                onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
              />
              <TextField
                label="Correo"
                type="email"
                required
                value={quoteForm.email}
                onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
              />
              <TextField
                label="Teléfono (opcional)"
                value={quoteForm.phone}
                onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
              />
              <TextField
                label="Mensaje (opcional)"
                multiline
                rows={3}
                value={quoteForm.message}
                onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setQuoteMoto(null)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={quoteSending}>
              {quoteSending ? 'Enviando...' : 'Enviar solicitud'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={!!toast}
        autoHideDuration={3500}
        onClose={() => setToast('')}
        message={toast}
      />
    </Container>
  )
}
