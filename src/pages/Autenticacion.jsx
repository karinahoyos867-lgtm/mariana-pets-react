
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { iniciarSesion } from '../services/authService'
import '../App.css'

function Autenticacion() {
  const navigate = useNavigate()

  const [formulario, setFormulario] = useState({
    correo: '',
    contrasena: '',
  })

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario({
      ...formulario,
      [name]: value,
    })
  }

  async function enviarFormulario(evento) {
    evento.preventDefault()
    setError('')
    setCargando(true)

    try {
      const respuesta = await iniciarSesion(formulario)
      const usuario = respuesta.datos

      if (usuario.rol !== 'ADMINISTRADORA') {
        setError('Esta cuenta no tiene permisos de administración.')
        return
      }

      localStorage.setItem('token', usuario.token)
      localStorage.setItem('usuario', JSON.stringify(usuario))

      navigate('/inicio', { replace: true })

    } catch (errorSolicitud) {
      setError(
        errorSolicitud.response?.data?.mensaje ||
        'No fue posible iniciar sesión. Verifica tus datos e inténtalo nuevamente.',
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="login-mp login-pantalla-principal">
      <div className="login-composicion">
        <section className="login-visual" aria-label="Mariana Pets, cuidado con cariño">
          <div className="login-visual-identidad">
            <span className="login-marca-huella" aria-hidden="true">🐾</span>
            <span>MARIANA PETS</span>
          </div>
          <p className="login-visual-etiqueta">UN ESPACIO PARA ELLOS</p>
          <h1>Cada mascota<br />tiene su historia.</h1>
          <p className="login-visual-descripcion">
            Nos alegra acompañarte en el cuidado de tus mejores amigos.
          </p>
          <img
            className="login-mascotas-ilustracion"
            src="/mascotas-login.svg"
            alt="Un perrito y un gatito juntos, acompañados de huellitas y accesorios para mascotas"
          />
          <p className="login-visual-pie">Cuidado con cariño, todos los días.</p>
        </section>

        <section className="login-card" aria-labelledby="titulo-acceso">
          <p className="login-bienvenida">BIENVENIDA DE NUEVO</p>
          <h2 id="titulo-acceso">¡Qué bueno verte!</h2>
          <p className="login-descripcion">Ingresa tus datos para continuar.</p>

          <form className="login-formulario" onSubmit={enviarFormulario}>
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              name="correo"
              type="email"
              placeholder="Ingresa tu correo"
              value={formulario.correo}
              onChange={actualizarCampo}
              autoComplete="username"
              required
            />

            <label htmlFor="contrasena">Contraseña</label>
            <input
              id="contrasena"
              name="contrasena"
              type="password"
              placeholder="Ingresa tu contraseña"
              value={formulario.contrasena}
              onChange={actualizarCampo}
              autoComplete="current-password"
              required
            />

            <Link className="login-recuperar" to="/recuperar">
              ¿Olvidaste tu contraseña?
            </Link>

            <button className="login-boton" type="submit" disabled={cargando}>
              {cargando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>

          <p className="login-enlace-cuenta">
            ¿Primera vez aquí? <Link to="/crear-cuenta">Crear cuenta de demostración</Link>
          </p>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <p className="login-pie">Un espacio creado con amor para tus mascotas ♥</p>
        </section>
      </div>
    </main>
  )
}

export default Autenticacion
