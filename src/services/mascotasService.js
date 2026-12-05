import { api } from './authService'

// Dirección de la API REST de Mariana Pets.
const API_URL = 'https://mariana-pets-springboot-production.up.railway.app/api/mascotas'

// Consulta las mascotas registradas en la base de datos.
export async function obtenerMascotas() {
  const respuesta = await api.get(API_URL)
  return respuesta.data
}

// Registra una mascota en la base de datos.
export async function registrarMascota(mascota) {
  const respuesta = await api.post(API_URL, mascota)
  return respuesta.data
}

export async function actualizarMascota(id, mascota) {
  const respuesta = await api.put(`${API_URL}/${id}`, mascota)
  return respuesta.data
}

export async function eliminarMascota(id) {
  const respuesta = await api.delete(`${API_URL}/${id}`)
  return respuesta.data
}

export async function obtenerHistorialCompras(mascotaId) {
  const respuesta = await api.get(`${API_URL}/${mascotaId}/compras`)
  return respuesta.data
}

export async function registrarCompraMascota(mascotaId, compra) {
  const respuesta = await api.post(
    `${API_URL}/${mascotaId}/compras`,
    compra,
  )
  return respuesta.data
}
