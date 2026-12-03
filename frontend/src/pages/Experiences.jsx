import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'

const EVENTS = [
  { title: 'Ruta Costa Sur', date: '12 Dic 2026', place: 'Valencia → Alicante', spots: 24 },
  { title: 'Track Day Motorland', date: '20 Dic 2026', place: 'Alcañiz', spots: 18 },
  { title: 'Aventura Pirineos', date: '08 Ene 2027', place: 'Jaca → Andorra', spots: 12 },
  { title: 'Noche de Motos', date: '15 Ene 2027', place: 'Madrid', spots: 60 },
]

export default function Experiences() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={1} sx={{ mb: 5 }}>
        <Typography variant="overline" color="primary.light" fontWeight={700} letterSpacing={2}>
          Comunidad
        </Typography>
        <Typography variant="h3" fontWeight={800}>
          Experiencias Motora
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 600 }}>
          Rutas, track days y encuentros con la comunidad. Súmate y vive la ruta.
        </Typography>
      </Stack>
      <Grid container spacing={3}>
        {EVENTS.map((ev) => (
          <Grid size={{ xs: 12, md: 6 }} key={ev.title}>
            <Card variant="outlined" sx={{ bgcolor: 'background.paper' }}>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h5" fontWeight={700}>
                      {ev.title}
                    </Typography>
                    <Chip label={`${ev.spots} plazas`} size="small" color="primary" />
                  </Stack>
                  <Typography color="text.secondary">{ev.date}</Typography>
                  <Typography color="text.secondary">{ev.place}</Typography>
                  <Button variant="contained" size="small" sx={{ alignSelf: 'flex-start' }}>
                    Inscribirme
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  )
}