import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
      <Stack spacing={2}>
        <Typography variant="h1" fontWeight={900} color="primary.main">
          404
        </Typography>
        <Typography variant="h5" fontWeight={700}>
          Página no encontrada
        </Typography>
        <Typography color="text.secondary">
          La ruta que buscas no existe o fue movida.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained" sx={{ alignSelf: 'center' }}>
          Volver al inicio
        </Button>
      </Stack>
    </Container>
  )
}