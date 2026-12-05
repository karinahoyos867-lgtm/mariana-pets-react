import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  actualizarMascota,
  eliminarMascota,
  obtenerHistorialCompras,
  obtenerMascotas,
  registrarCompraMascota,
} from '../services/mascotasService'
import { obtenerProductos } from '../services/productosService'

function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO')
}

function formatoMoneda(valor) {
  return Number(valor).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
  })
}

function formatearEdad(mascota) {
  const unidad = mascota.unidadEdad || 'años'
  const singular = Number(mascota.edad) === 1
  const textoUnidad = unidad === 'meses'
    ? (singular ? 'mes' : 'meses')
    : (singular ? 'año' : 'años')

  return `${mascota.edad} ${textoUnidad}`
}

// Pantalla para consultar, actualizar y eliminar mascotas registradas en MySQL.
function ListadoMascotas() {
  const ubicacion = useLocation()
  const mensajeExito = ubicacion.state?.mensaje
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeAccion, setMensajeAccion] = useState('')
  const [idEdicion, setIdEdicion] = useState(null)
  const [formularioEdicion, setFormularioEdicion] = useState({
    nombre: '',
    especie: '',
    raza: '',
    edad: '',
    unidadEdad: 'años',
    propietario: '',
  })
  const [busquedaNombre, setBusquedaNombre] = useState('')
  const [mascotaSeleccionadaId, setMascotaSeleccionadaId] = useState(null)
  const [mascotaHistorialId, setMascotaHistorialId] = useState(null)
  const [historialCompras, setHistorialCompras] = useState([])
  const [productosDisponibles, setProductosDisponibles] = useState([])
  const [formularioCompra, setFormularioCompra] = useState({
    productoId: '',
    cantidad: '1',
  })
  const [cargandoHistorial, setCargandoHistorial] = useState(false)
  const [guardandoCompra, setGuardandoCompra] = useState(false)
  const [errorHistorial, setErrorHistorial] = useState('')
  const [mensajeCompra, setMensajeCompra] = useState('')

  const mascotasOrdenadas = [...mascotas].sort(
    (mascotaA, mascotaB) => Number(mascotaB.id) - Number(mascotaA.id),
  )
  const mascotasFiltradas = mascotasOrdenadas.filter((mascota) =>
    normalizarTexto(mascota.nombre).includes(normalizarTexto(busquedaNombre.trim())),
  )
  const mascotaHistorial = mascotas.find(
    (mascota) => mascota.id === mascotaHistorialId,
  )
  const mascotaSeleccionada = mascotas.find(
    (mascota) => mascota.id === mascotaSeleccionadaId,
  )

  useEffect(() => {
    async function cargarMascotas() {
      try {
        const datos = await obtenerMascotas()
        setMascotas(datos)
      } catch {
        setError(
          'No fue posible consultar las mascotas. Verifica que Spring Boot esté funcionando.',
        )
      } finally {
        setCargando(false)
      }
    }

    cargarMascotas()
  }, [])

  async function manejarEliminacion(id, nombre) {
    const confirmar = window.confirm(
      '¿Seguro que deseas eliminar a ' + nombre + '?',
    )

    if (!confirmar) return

    setError('')
    setMensajeAccion('')

    try {
      const respuesta = await eliminarMascota(id)
      setMensajeAccion(respuesta.mensaje)
      if (mascotaSeleccionadaId === id) setMascotaSeleccionadaId(null)
      if (mascotaHistorialId === id) setMascotaHistorialId(null)
      setMascotas(await obtenerMascotas())
    } catch (errorEliminacion) {
      setError(
        errorEliminacion.response?.data?.mensaje ||
          'No fue posible eliminar la mascota.',
      )
    }
  }

  function iniciarEdicion(mascota) {
    setIdEdicion(mascota.id)
    setFormularioEdicion({
      nombre: mascota.nombre,
      especie: mascota.especie,
      raza: mascota.raza,
      edad: String(mascota.edad),
      unidadEdad: mascota.unidadEdad || 'años',
      propietario: mascota.propietario,
    })
    setError('')
    setMensajeAccion('')
  }

  function manejarCambioEdicion(evento) {
    const { name, value } = evento.target
    setFormularioEdicion((actual) => ({
      ...actual,
      [name]: value,
    }))
  }

  async function guardarEdicion(evento) {
    evento.preventDefault()
    setError('')
    setMensajeAccion('')

    try {
      const respuesta = await actualizarMascota(idEdicion, {
        ...formularioEdicion,
        nombre: formularioEdicion.nombre.trim(),
        especie: formularioEdicion.especie.trim(),
        raza: formularioEdicion.raza.trim(),
        edad: Number(formularioEdicion.edad),
        unidadEdad: formularioEdicion.unidadEdad,
        propietario: formularioEdicion.propietario.trim(),
      })

      setMensajeAccion(respuesta.mensaje)
      setIdEdicion(null)
      setMascotas(await obtenerMascotas())
    } catch (errorActualizacion) {
      setError(
        errorActualizacion.response?.data?.mensaje ||
          'No fue posible actualizar la mascota.',
      )
    }
  }

  async function alternarHistorial(mascota) {
    if (mascotaHistorialId === mascota.id) {
      setMascotaHistorialId(null)
      setErrorHistorial('')
      setMensajeCompra('')
      return
    }

    setMascotaHistorialId(mascota.id)
    setCargandoHistorial(true)
    setErrorHistorial('')
    setMensajeCompra('')
    setFormularioCompra({ productoId: '', cantidad: '1' })

    try {
      const historial = await obtenerHistorialCompras(mascota.id)
      setHistorialCompras(historial)
    } catch (errorCarga) {
      setErrorHistorial(
        errorCarga.response?.data?.detail ||
          errorCarga.response?.data?.mensaje ||
          'No fue posible cargar el historial. Verifica que la tabla de compras esté creada.',
      )
      setHistorialCompras([])
      setCargandoHistorial(false)
      return
    }

    try {
      const productos = await obtenerProductos()
      setProductosDisponibles(productos.filter((producto) => producto.cantidad > 0))
    } catch {
      setErrorHistorial(
        'El historial se cargó, pero no fue posible consultar los productos disponibles.',
      )
      setProductosDisponibles([])
    } finally {
      setCargandoHistorial(false)
    }
  }

  function manejarCambioCompra(evento) {
    const { name, value } = evento.target
    setFormularioCompra((actual) => ({ ...actual, [name]: value }))
  }

  async function guardarCompra(evento) {
    evento.preventDefault()
    if (!mascotaHistorialId) return

    setGuardandoCompra(true)
    setErrorHistorial('')
    setMensajeCompra('')

    try {
      const respuesta = await registrarCompraMascota(mascotaHistorialId, {
        productoId: Number(formularioCompra.productoId),
        cantidad: Number(formularioCompra.cantidad),
      })
      setMensajeCompra(respuesta.mensaje)
      setFormularioCompra({ productoId: '', cantidad: '1' })
    } catch (errorCompra) {
      setErrorHistorial(
        errorCompra.response?.data?.detail ||
          errorCompra.response?.data?.mensaje ||
          errorCompra.response?.data?.message ||
          'No fue posible registrar la compra.',
      )
      setGuardandoCompra(false)
      return
    }

    try {
      const [historial, productos] = await Promise.all([
        obtenerHistorialCompras(mascotaHistorialId),
        obtenerProductos(),
      ])
      setHistorialCompras(historial)
      setProductosDisponibles(productos.filter((producto) => producto.cantidad > 0))
    } catch {
      setErrorHistorial(
        'La compra quedó registrada, pero no se pudo actualizar esta vista. Cierra y vuelve a abrir el historial para refrescarlo.',
      )
    } finally {
      setGuardandoCompra(false)
    }
  }

  return (
    <main className="contenedor">
      <header className="encabezado">
        <h1>Mariana Pets</h1>
        <p>Consulta de mascotas registradas</p>
      </header>

      <section className="tarjeta">
        <h2>Listado de mascotas</h2>

        <div className="buscador-mascotas">
          <label htmlFor="buscar-mascota">Buscar mascota por nombre</label>
          <input
            id="buscar-mascota"
            type="search"
            value={busquedaNombre}
            onChange={(evento) => {
              setBusquedaNombre(evento.target.value)
              setMascotaHistorialId(null)
            }}
            placeholder="Escribe el nombre de la mascota"
          />
        </div>

        {mensajeAccion && (
          <p className="mensaje" role="status">
            {mensajeAccion}
          </p>
        )}

        {mensajeExito && (
          <p className="mensaje" role="status">
            {mensajeExito}
          </p>
        )}

        {idEdicion !== null && (
          <form className="formulario" onSubmit={guardarEdicion}>
            <h3>Editar mascota</h3>

            <label htmlFor="editar-nombre">Nombre</label>
            <input
              id="editar-nombre"
              name="nombre"
              value={formularioEdicion.nombre}
              onChange={manejarCambioEdicion}
              required
            />

            <label htmlFor="editar-especie">Especie</label>
            <input
              id="editar-especie"
              name="especie"
              value={formularioEdicion.especie}
              onChange={manejarCambioEdicion}
              required
            />

            <label htmlFor="editar-raza">Raza</label>
            <input
              id="editar-raza"
              name="raza"
              value={formularioEdicion.raza}
              onChange={manejarCambioEdicion}
              required
            />

            <label htmlFor="editar-edad">Edad</label>
            <input
              id="editar-edad"
              name="edad"
              type="number"
              min="0"
              step="1"
              value={formularioEdicion.edad}
              onChange={manejarCambioEdicion}
              required
            />

            <label htmlFor="editar-unidad-edad">Unidad de edad</label>
            <select
              id="editar-unidad-edad"
              name="unidadEdad"
              value={formularioEdicion.unidadEdad}
              onChange={manejarCambioEdicion}
              required
            >
              <option value="meses">Meses</option>
              <option value="años">Años</option>
            </select>

            <label htmlFor="editar-propietario">Propietario</label>
            <input
              id="editar-propietario"
              name="propietario"
              value={formularioEdicion.propietario}
              onChange={manejarCambioEdicion}
              required
            />

            <button className="boton" type="submit">
              Guardar cambios
            </button>
            <button
              className="boton boton-secundario"
              type="button"
              onClick={() => setIdEdicion(null)}
            >
              Cancelar
            </button>
          </form>
        )}

        {cargando ? (
          <p>Cargando información...</p>
        ) : error ? (
          <p className="mensaje" role="alert">
            {error}
          </p>
        ) : mascotas.length === 0 ? (
          <p>No hay mascotas registradas.</p>
        ) : mascotasFiltradas.length === 0 ? (
          <p>No encontramos mascotas con ese nombre.</p>
        ) : (
          <>
            <p className="resultado-busqueda">
              {mascotasFiltradas.length} mascota{mascotasFiltradas.length === 1 ? '' : 's'} encontrada{mascotasFiltradas.length === 1 ? '' : 's'}
            </p>
            {mascotaSeleccionada && (
              <section className="ficha-mascota" aria-labelledby="titulo-ficha-mascota">
                <div className="ficha-mascota-datos">
                  <p className="ficha-etiqueta">Ficha de mascota</p>
                  <h3 id="titulo-ficha-mascota">{mascotaSeleccionada.nombre}</h3>
                  <dl className="ficha-campos">
                    <div><dt>Especie</dt><dd>{mascotaSeleccionada.especie}</dd></div>
                    <div><dt>Raza</dt><dd>{mascotaSeleccionada.raza}</dd></div>
                    <div><dt>Edad</dt><dd>{formatearEdad(mascotaSeleccionada)}</dd></div>
                    <div><dt>Propietario</dt><dd>{mascotaSeleccionada.propietario}</dd></div>
                  </dl>
                </div>
                <aside className="ficha-mascota-opciones" aria-label="Opciones de la mascota">
                  <h4>Opciones</h4>
                  <button className="boton boton-secundario" type="button" onClick={() => iniciarEdicion(mascotaSeleccionada)}>
                    Editar información
                  </button>
                  <button className="boton" type="button" onClick={() => manejarEliminacion(mascotaSeleccionada.id, mascotaSeleccionada.nombre)}>
                    Eliminar mascota
                  </button>
                  <button
                    className="boton boton-historial"
                    type="button"
                    aria-expanded={mascotaHistorialId === mascotaSeleccionada.id}
                    onClick={() => alternarHistorial(mascotaSeleccionada)}
                  >
                    {mascotaHistorialId === mascotaSeleccionada.id ? 'Cerrar compras' : 'Historial de compras'}
                  </button>
                  <button className="boton boton-secundario" type="button" onClick={() => setMascotaSeleccionadaId(null)}>
                    Cerrar ficha
                  </button>
                </aside>
            {mascotaHistorial && (
              <section className="panel-historial" aria-labelledby="titulo-historial">
                <div className="panel-historial-encabezado">
                  <div>
                    <h3 id="titulo-historial">
                      Compras de {mascotaHistorial.nombre}
                    </h3>
                    <p>Responsable: {mascotaHistorial.propietario}</p>
                    <p>
                      Registra cada venta para consultarla después. Las compras
                      anteriores no se cargan automáticamente.
                    </p>
                  </div>
                </div>

                <form className="formulario formulario-compra" onSubmit={guardarCompra}>
                  <label htmlFor="compra-producto">Producto</label>
                  <select
                    id="compra-producto"
                    name="productoId"
                    value={formularioCompra.productoId}
                    onChange={manejarCambioCompra}
                    required
                  >
                    <option value="">Selecciona un producto</option>
                    {productosDisponibles.map((producto) => (
                      <option key={producto.id} value={producto.id}>
                        {producto.nombre} ({producto.cantidad} disponibles)
                      </option>
                    ))}
                  </select>

                  <label htmlFor="compra-cantidad">Cantidad</label>
                  <input
                    id="compra-cantidad"
                    name="cantidad"
                    type="number"
                    min="1"
                    step="1"
                    value={formularioCompra.cantidad}
                    onChange={manejarCambioCompra}
                    required
                  />

                  <button
                    className="boton"
                    type="submit"
                    disabled={guardandoCompra || productosDisponibles.length === 0}
                  >
                    {guardandoCompra ? 'Guardando compra…' : 'Registrar compra'}
                  </button>
                </form>

                {errorHistorial && (
                  <p className="mensaje mensaje-error" role="alert">
                    {errorHistorial}
                  </p>
                )}
                {mensajeCompra && (
                  <p className="mensaje" role="status">{mensajeCompra}</p>
                )}
                {!cargandoHistorial && !errorHistorial && productosDisponibles.length === 0 && (
                  <p className="mensaje">
                    No hay productos con existencias disponibles para registrar una compra.
                  </p>
                )}
                {cargandoHistorial ? (
                  <p>Cargando historial…</p>
                ) : historialCompras.length === 0 ? (
                  <p>Aún no hay compras registradas para esta mascota.</p>
                ) : (
                  <div className="lista-historial-compras">
                    {historialCompras.map((compra) => (
                      <article className="compra-item" key={compra.id}>
                        <div>
                          <strong>{compra.producto_nombre}</strong>
                          <span>
                            {compra.cantidad} unidad{compra.cantidad === 1 ? '' : 'es'}
                            {' · '}
                            {new Date(compra.fecha_compra).toLocaleString('es-CO')}
                          </span>
                        </div>
                        <strong>
                          {formatoMoneda(
                            Number(compra.precio_unitario) * Number(compra.cantidad),
                          )}
                        </strong>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
              </section>
            )}
            <div className="tabla-contenedor">
              <table className="tabla-mascotas">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Especie</th>
                    <th>Raza</th>
                    <th>Edad</th>
                    <th>Propietario</th>
                  </tr>
                </thead>
                <tbody>
                  {mascotasFiltradas.map((mascota) => (
                    <tr key={mascota.id}>
                      <td data-label="Nombre">
                        <button
                          className="nombre-mascota-enlace"
                          type="button"
                          aria-expanded={mascotaSeleccionadaId === mascota.id}
                          onClick={() => {
                            setMascotaSeleccionadaId(mascota.id)
                            setIdEdicion(null)
                          }}
                        >
                          {mascota.nombre}
                        </button>
                      </td>
                      <td data-label="Especie">{mascota.especie}</td>
                      <td data-label="Raza">{mascota.raza}</td>
                      <td data-label="Edad">{formatearEdad(mascota)}</td>
                      <td data-label="Propietario">{mascota.propietario}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>


          </>
        )}

        <Link to="/inicio" className="boton boton-secundario">
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}

export default ListadoMascotas
