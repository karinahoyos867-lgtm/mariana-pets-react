import axios from 'axios'

const API_URL = 'https://servicio-auth-production-c8139048.up.railway.app/api/auth'

export const api = axios.create()

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export async function registrarUsuario(usuario) {
  const respuesta = await axios.post(`${API_URL}/register`, usuario)
  return respuesta.data
}

export async function iniciarSesion(credenciales) {
  const respuesta = await axios.post(`${API_URL}/login`, credenciales)
  return respuesta.data
}

export async function solicitarRecuperacion(correo) {
  const respuesta = await axios.post(`${API_URL}/recuperar`, { correo })
  return respuesta.data
}

export async function restablecerContrasena(datos) {
  const respuesta = await axios.post(`${API_URL}/restablecer`, datos)
  return respuesta.data
}
