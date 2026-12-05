
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Inicio from './pages/Inicio'
import RegistroMascota from './pages/RegistroMascota'
import ListadoMascotas from './pages/ListadoMascotas'
import Productos from './pages/Productos'
import Autenticacion from './pages/Autenticacion'
import RegistroUsuario from './pages/RegistroUsuario'
import RecuperarContrasena from './pages/RecuperarContrasena'
import './App.css'

function RutaProtegida({ children }) {
  const token = localStorage.getItem('token')
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null')

  if (!token || usuario?.rol !== 'ADMINISTRADORA') {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Autenticacion />} />
        <Route path="/acceso" element={<Navigate to="/" replace />} />
        <Route path="/crear-cuenta" element={<RegistroUsuario />} />
        <Route path="/recuperar" element={<RecuperarContrasena />} />

        <Route
          path="/inicio"
          element={
            <RutaProtegida>
              <Inicio />
            </RutaProtegida>
          }
        />

        <Route
          path="/registro"
          element={
            <RutaProtegida>
              <RegistroMascota />
            </RutaProtegida>
          }
        />

        <Route
          path="/mascotas"
          element={
            <RutaProtegida>
              <ListadoMascotas />
            </RutaProtegida>
          }
        />

        <Route
          path="/productos"
          element={
            <RutaProtegida>
              <Productos />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
