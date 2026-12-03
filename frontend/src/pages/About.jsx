import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'

export default function About() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <Typography variant="overline" color="primary.light" fontWeight={700} letterSpacing={2}>
            Nosotros
          </Typography>
          <Typography variant="h3" fontWeight={800}>
            Motora: vive la ruta
          </Typography>
        </Stack>
        <Typography color="text.secondary" sx={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
          Motora nace de la pasión por las dos ruedas. Diseñamos y seleccionamos motocicletas de
          alto cilindraje para quienes convierten cada ruta en una historia. Nuestro compromiso es
          ofrecer máquinas de precisión, una comunidad activa y experiencias que van más allá del
          asfalto.
        </Typography>
        <Grid container spacing={3}>
          {[
            { title: 'Misión', text: 'Acercar la mejor ingeniería motera a cada rider.' },
            { title: 'Visión', text: 'Ser la comunidad de motos de referencia en España.' },
            { title: 'Valores', text: 'Pasión, seguridad, innovación y respeto.' },
          ].map((v) => (
            <Grid size={{ xs: 12, md: 4 }} key={v.title}>
              <Card variant="outlined" sx={{ height: '100%', bgcolor: 'background.paper' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} color="primary.main">
                    {v.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {v.text}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Container>
  )
}