
import { api } from './authService'

const API_URL = 'https://mariana-pets-springboot-production.up.railway.app/api/productos'

export async function obtenerProductos() {
  const respuesta = await api.get(API_URL)
  return respuesta.data
}

export async function registrarProducto(producto) {
  const respuesta = await api.post(API_URL, producto)
  return respuesta.data
}

export async function actualizarProducto(id, producto) {
  const respuesta = await api.put(`${API_URL}/${id}`, producto)
  return respuesta.data
}

export async function eliminarProducto(id) {
  const respuesta = await api.delete(`${API_URL}/${id}`)
  return respuesta.data
}
