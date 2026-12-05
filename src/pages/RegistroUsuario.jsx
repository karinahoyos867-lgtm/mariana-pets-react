import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registrarUsuario } from '../services/authService'
import '../App.css'

function RegistroUsuario() {
  const navegar = useNavigate()
  const [formulario, setFormulario] = useState({ nombre: '', correo: '', contrasena: '', confirmar: '' })
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState(false)
  const [guardando, setGuardando] = useState(false)

  function actualizar(evento) {
    setFormulario((anterior) => ({ ...anterior, [evento.target.name]: evento.target.value }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setMensaje('')
    setError(false)
    if (formulario.contrasena !== formulario.confirmar) {
      setMensaje('Las contraseñas no coinciden.')
      setError(true)
      return
    }
    setGuardando(true)
    try {
      const resultado = await registrarUsuario({
        nombre: formulario.nombre.trim(),
        correo: formulario.correo.trim(),
        contrasena: formulario.contrasena,
      })
      setMensaje(resultado.mensaje || 'Cuenta creada. Ya puedes iniciar sesión.')
      setFormulario({ nombre: '', correo: '', contrasena: '', confirmar: '' })
      setTimeout(() => navegar('/', { replace: true }), 1800)
    } catch (solicitud) {
      setMensaje(solicitud.response?.data?.mensaje || 'No se pudo crear la cuenta. Revisa los datos y que el servicio esté activo.')
      setError(true)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <main className="login-mp">
      <section className="login-card">
        <div className="login-logo">🐾</div>
        <h1>Mariana Pets</h1>
        <div className="login-separador" />
        <h2>Crear cuenta</h2>
        <p className="login-descripcion">Registra la cuenta administradora para la demostración local.</p>
        <form className="login-formulario" onSubmit={enviar}>
          <label htmlFor="nombre">Nombre</label>
          <input id="nombre" name="nombre" value={formulario.nombre} onChange={actualizar} maxLength="80" autoComplete="name" required />
          <label htmlFor="correo">Correo electrónico</label>
          <input id="correo" name="correo" type="email" value={formulario.correo} onChange={actualizar} maxLength="120" autoComplete="email" required />
          <label htmlFor="contrasena">Contraseña (mínimo 8 caracteres)</label>
          <input id="contrasena" name="contrasena" type="password" value={formulario.contrasena} onChange={actualizar} minLength="8" maxLength="100" autoComplete="new-password" required />
          <label htmlFor="confirmar">Confirmar contraseña</label>
          <input id="confirmar" name="confirmar" type="password" value={formulario.confirmar} onChange={actualizar} minLength="8" maxLength="100" autoComplete="new-password" required />
          <button className="login-boton" type="submit" disabled={guardando}>{guardando ? 'Creando cuenta...' : 'Crear cuenta'}</button>
        </form>
        {mensaje && <p className={error ? 'login-error' : 'login-aviso'} role={error ? 'alert' : 'status'}>{mensaje}</p>}
        <p className="login-enlace-cuenta"><Link to="/">Volver al inicio de sesión</Link></p>
      </section>
    </main>
  )
}

export default RegistroUsuario
