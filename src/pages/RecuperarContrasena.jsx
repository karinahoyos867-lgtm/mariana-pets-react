import { useState } from 'react'
import { Link } from 'react-router-dom'
import { solicitarRecuperacion, restablecerContrasena } from '../services/authService'
import '../App.css'

function RecuperarContrasena() {
  const [correo, setCorreo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [nuevaContrasena, setNuevaContrasena] = useState('')
  const [codigoSolicitado, setCodigoSolicitado] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [codigoDemo, setCodigoDemo] = useState('')
  const [error, setError] = useState(false)
  const [cargando, setCargando] = useState(false)

  async function pedirCodigo(evento) {
    evento.preventDefault()
    setError(false)
    setMensaje('')
    setCargando(true)
    try {
      const resultado = await solicitarRecuperacion(correo.trim())
      setCodigoSolicitado(true)
      setCodigoDemo(resultado.datos?.codigo || '')
      setMensaje(resultado.mensaje)
    } catch (solicitud) {
      setError(true)
      setMensaje(solicitud.response?.data?.mensaje || 'No se pudo solicitar el código. Revisa que el servicio esté activo.')
    } finally {
      setCargando(false)
    }
  }

  async function guardarNuevaContrasena(evento) {
    evento.preventDefault()
    setError(false)
    setMensaje('')
    setCargando(true)
    try {
      const resultado = await restablecerContrasena({ correo: correo.trim(), codigo, nuevaContrasena })
      setMensaje(resultado.mensaje)
      setCodigoDemo('')
      setTimeout(() => { window.location.href = '/' }, 1800)
    } catch (solicitud) {
      setError(true)
      setMensaje(solicitud.response?.data?.mensaje || 'No se pudo cambiar la contraseña.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="login-mp">
      <section className="login-card">
        <div className="login-logo">🐾</div>
        <h1>Mariana Pets</h1>
        <div className="login-separador" />
        <h2>Recuperar contraseña</h2>
        <p className="login-descripcion">Solicita un código y úsalo para crear una contraseña nueva.</p>
        {!codigoSolicitado ? (
          <form className="login-formulario" onSubmit={pedirCodigo}>
            <label htmlFor="correo-recuperacion">Correo electrónico</label>
            <input id="correo-recuperacion" type="email" value={correo} onChange={(evento) => setCorreo(evento.target.value)} autoComplete="email" required />
            <button className="login-boton" type="submit" disabled={cargando}>{cargando ? 'Solicitando...' : 'Solicitar código'}</button>
          </form>
        ) : (
          <form className="login-formulario" onSubmit={guardarNuevaContrasena}>
            <label htmlFor="correo-confirmacion">Correo electrónico</label>
            <input id="correo-confirmacion" type="email" value={correo} readOnly />
            <label htmlFor="codigo">Código de recuperación</label>
            <input id="codigo" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={codigo} onChange={(evento) => setCodigo(evento.target.value)} required />
            <label htmlFor="nueva-contrasena">Nueva contraseña (mínimo 8 caracteres)</label>
            <input id="nueva-contrasena" type="password" minLength="8" maxLength="100" autoComplete="new-password" value={nuevaContrasena} onChange={(evento) => setNuevaContrasena(evento.target.value)} required />
            <button className="login-boton" type="submit" disabled={cargando}>{cargando ? 'Guardando...' : 'Cambiar contraseña'}</button>
          </form>
        )}
        {mensaje && <p className={error ? 'login-error' : 'login-aviso'} role={error ? 'alert' : 'status'}>{mensaje}</p>}
        {codigoDemo && <p className="login-codigo-demo">Código local de demostración: <strong>{codigoDemo}</strong></p>}
        <p className="login-enlace-cuenta"><Link to="/">Volver al inicio de sesión</Link></p>
      </section>
    </main>
  )
}

export default RecuperarContrasena
