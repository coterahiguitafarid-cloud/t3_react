import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../shared/api.js'

export default function Dashboard() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [favorites, setFavorites] = useState([])

  // Carga los favoritos reales del usuario.
  useEffect(() => {
    api
      .getFavorites()
      .then(setFavorites)
      .catch(() => setError('No se pudieron cargar tus favoritos.'))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await updateProfile({ name, phone })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err.message)
    }
  }

  const removeFavorite = async (id) => {
    try {
      await api.removeFavorite(id)
      setFavorites((prev) => prev.filter((f) => f.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: 28 }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Box>
            <Typography variant="overline" color="primary.light" fontWeight={700}>
              Mi panel
            </Typography>
            <Typography variant="h4" fontWeight={800}>
              Hola, {user?.name}
            </Typography>
            <Typography color="text.secondary">{user?.email}</Typography>
          </Box>
        </Stack>

        {saved && <Alert severity="success">Perfil actualizado.</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card>
              <CardContent>
                <Stack spacing={2} component="form" onSubmit={handleSave}>
                  <Typography variant="h6" fontWeight={700}>
                    Editar perfil
                  </Typography>
                  <TextField
                    label="Nombre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    fullWidth
                  />
                  <TextField
                    label="Teléfono"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    fullWidth
                  />
                  <TextField label="Correo" value={user?.email || ''} disabled fullWidth />
                  <Button type="submit" variant="contained">
                    Guardar cambios
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6" fontWeight={700}>
                    Mis favoritos ({favorites.length})
                  </Typography>
                  {favorites.length === 0 ? (
                    <Typography color="text.secondary">
                      Todavía no guardas ninguna moto.{' '}
                      <Typography component={RouterLink} to="/modelos" color="primary.light">
                        Explora el catálogo
                      </Typography>
                    </Typography>
                  ) : (
                    favorites.map((moto) => (
                      <Stack
                        key={moto.id}
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                      >
                        <Box>
                          <Typography fontWeight={600}>{moto.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {moto.brand} · {Number(moto.price).toLocaleString('es-ES')} €
                          </Typography>
                        </Box>
                        <Button size="small" color="error" onClick={() => removeFavorite(moto.id)}>
                          Quitar
                        </Button>
                      </Stack>
                    ))
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </Container>
  )
}
