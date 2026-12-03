import { useState } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

// Color del chip segun el estado de la moto.
const STATUS_COLOR = {
  disponible: 'success',
  reservada: 'warning',
  vendida: 'default',
  proximamente: 'info',
}

// Precio en euros sin decimales si son .00.
const formatPrice = (value) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
    .format(value)

export default function MotorcycleCard({ moto, isFavorite, onToggleFavorite, onQuote, onOpenDetail }) {
  const [busy, setBusy] = useState(false)

  const handleFavorite = async () => {
    setBusy(true)
    try {
      await onToggleFavorite(moto)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderColor: 'rgba(255,255,255,0.1)',
        transition: 'border-color 180ms ease, transform 180ms ease',
        '&:hover': { borderColor: 'primary.main', transform: 'translateY(-4px)' },
      }}
    >
      {moto.imageUrl && (
        <CardMedia component="img" height="170" image={moto.imageUrl} alt={moto.name} />
      )}
      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="overline" color="primary.light" fontWeight={700}>
                {moto.brand?.name} · {moto.category?.name}
              </Typography>
              <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                {moto.name}
              </Typography>
            </Box>
            <Tooltip title={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}>
              <IconButton
                onClick={handleFavorite}
                disabled={busy}
                size="small"
                color={isFavorite ? 'primary' : 'default'}
              >
                {isFavorite ? '★' : '☆'}
              </IconButton>
            </Tooltip>
          </Stack>

          <Typography variant="h5" fontWeight={800} color="primary.main">
            {formatPrice(moto.price)}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Chip label={`${moto.year}`} size="small" variant="outlined" />
            {moto.engineCc && (
              <Chip label={`${moto.engineCc} cc`} size="small" variant="outlined" />
            )}
            {moto.powerHp && <Chip label={`${moto.powerHp} HP`} size="small" variant="outlined" />}
            <Chip
              label={moto.status}
              size="small"
              color={STATUS_COLOR[moto.status] || 'default'}
              variant={moto.status === 'disponible' ? 'filled' : 'outlined'}
            />
          </Stack>

          <Stack direction="row" spacing={1} sx={{ mt: 'auto' }}>
            <Button size="small" variant="outlined" onClick={() => onOpenDetail(moto)}>
              Ver detalles
            </Button>
            <Button size="small" variant="contained" onClick={() => onQuote(moto)}>
              Cotizar
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
