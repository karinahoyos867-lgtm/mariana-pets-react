import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  actualizarProducto,
  eliminarProducto,
  obtenerProductos,
  registrarProducto,
} from '../services/productosService'

function fechaLocal() {
  const ahora = new Date()
  return new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

function formularioVacio() {
  return {
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: '',
    proveedor: '',
    cantidad: '0',
    stock_minimo: '3',
    precio: '',
    fecha_ingreso: fechaLocal(),
    fecha_vencimiento: '',
  }
}

function mensajeDeError(error) {
  return (
    error.response?.data?.detail ||
    error.response?.data?.mensaje ||
    error.response?.data?.message ||
    'No fue posible completar la operación. Verifica que Spring Boot esté funcionando.'
  )
}

function umbralAviso(producto) {
  return Math.max(3, Number(producto.stock_minimo) || 0)
}

function Productos() {
  const [productos, setProductos] = useState([])
  const [productoSeleccionadoId, setProductoSeleccionadoId] = useState(null)
  const [formulario, setFormulario] = useState(formularioVacio)
  const [idEdicion, setIdEdicion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const productosBajoStock = productos.filter(
    (producto) => Number(producto.cantidad) <= umbralAviso(producto),
  )
const productoSeleccionado = productos.find(
  (producto) => Number(producto.id) === Number(productoSeleccionadoId),
)
  useEffect(() => {
    async function cargarProductos() {
      try {
        setProductos(await obtenerProductos())
      } catch (errorCarga) {
        setError(mensajeDeError(errorCarga))
      } finally {
        setCargando(false)
      }
    }

    cargarProductos()
  }, [])

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
  }

  function iniciarEdicion(producto) {
    setIdEdicion(producto.id)
    setFormulario({
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      categoria: producto.categoria,
      proveedor: producto.proveedor,
      cantidad: String(producto.cantidad),
      stock_minimo: String(producto.stock_minimo),
      precio: String(producto.precio),
      fecha_ingreso: producto.fecha_ingreso,
      fecha_vencimiento: producto.fecha_vencimiento || '',
    })
    setError('')
    setMensaje('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelarEdicion() {
    setIdEdicion(null)
    setFormulario(formularioVacio())
    setError('')
    setMensaje('')
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setError('')
    setMensaje('')

    const producto = {
      ...formulario,
      codigo: formulario.codigo.trim(),
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim() || null,
      categoria: formulario.categoria.trim(),
      proveedor: formulario.proveedor.trim(),
      cantidad: Number(formulario.cantidad),
      stock_minimo: Number(formulario.stock_minimo),
      precio: Number(formulario.precio),
      fecha_vencimiento: formulario.fecha_vencimiento || null,
    }

    setGuardando(true)
    try {
      if (idEdicion === null) {
        await registrarProducto(producto)
        setMensaje('Producto registrado correctamente.')
      } else {
        await actualizarProducto(idEdicion, producto)
        setMensaje('Producto actualizado correctamente.')
      }

      setProductos(await obtenerProductos())
      setIdEdicion(null)
      setFormulario(formularioVacio())
    } catch (errorGuardado) {
      setError(mensajeDeError(errorGuardado))
    } finally {
      setGuardando(false)
    }
  }

  async function manejarEliminacion(producto) {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar el producto ${producto.nombre}?`,
    )
    if (!confirmar) return

    setError('')
    setMensaje('')
    try {
      await eliminarProducto(producto.id)
      setProductos(await obtenerProductos())
      setMensaje('Producto eliminado correctamente.')
      if (idEdicion === producto.id) cancelarEdicion()
    } catch (errorEliminacion) {
      setError(mensajeDeError(errorEliminacion))
    }
  }

  return (
    <main className="contenedor">
      <header className="encabezado">
        <h1>Mariana Pets</h1>
        <p>Control de inventario</p>
      </header>

      <section className="tarjeta">
        <h2>{idEdicion === null ? 'Registrar producto' : 'Editar producto'}</h2>
        <p>Completa los datos del producto. La fecha de vencimiento es opcional.</p>

        {error && <p className="mensaje" role="alert">{error}</p>}
        {mensaje && <p className="mensaje" role="status">{mensaje}</p>}

        <form className="formulario" onSubmit={manejarEnvio}>
          <label htmlFor="producto-codigo">Código de barras *</label>
          <input
            id="producto-codigo"
            name="codigo"
            value={formulario.codigo}
            onChange={manejarCambio}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter') {
                evento.preventDefault()
                document.getElementById('producto-nombre')?.focus()
              }
            }}
            maxLength="50"
            autoComplete="off"
            aria-describedby="ayuda-codigo-barras"
            required
          />

          <p id="ayuda-codigo-barras" className="ayuda-codigo-barras">
            Haz clic en este campo y escanea con la pistola. Después completa los datos del producto.
          </p>

          <label htmlFor="producto-nombre">Nombre *</label>
          <input
            id="producto-nombre"
            name="nombre"
            value={formulario.nombre}
            onChange={manejarCambio}
            maxLength="120"
            required
          />

          <label htmlFor="producto-descripcion">Descripción</label>
          <input
            id="producto-descripcion"
            name="descripcion"
            value={formulario.descripcion}
            onChange={manejarCambio}
            maxLength="500"
          />

          <label htmlFor="producto-categoria">Categoría *</label>
          <input
            id="producto-categoria"
            name="categoria"
            value={formulario.categoria}
            onChange={manejarCambio}
            maxLength="80"
            required
          />

          <label htmlFor="producto-proveedor">Proveedor *</label>
          <input
            id="producto-proveedor"
            name="proveedor"
            value={formulario.proveedor}
            onChange={manejarCambio}
            maxLength="120"
            required
          />

          <label htmlFor="producto-cantidad">Cantidad disponible *</label>
          <input
            id="producto-cantidad"
            name="cantidad"
            type="number"
            min="0"
            step="1"
            value={formulario.cantidad}
            onChange={manejarCambio}
            required
          />

          <label htmlFor="producto-stock-minimo">Avisar cuando queden (mínimo 3 recomendado) *</label>
          <input
            id="producto-stock-minimo"
            name="stock_minimo"
            type="number"
            min="0"
            step="1"
            value={formulario.stock_minimo}
            onChange={manejarCambio}
            required
          />

          <label htmlFor="producto-precio">Precio *</label>
          <input
            id="producto-precio"
            name="precio"
            type="number"
            min="0"
            step="0.01"
            value={formulario.precio}
            onChange={manejarCambio}
            required
          />

          <label htmlFor="producto-fecha-ingreso">Fecha de ingreso *</label>
          <input
            id="producto-fecha-ingreso"
            name="fecha_ingreso"
            type="date"
            value={formulario.fecha_ingreso}
            onChange={manejarCambio}
            required
          />

          <label htmlFor="producto-fecha-vencimiento">Fecha de vencimiento</label>
          <input
            id="producto-fecha-vencimiento"
            name="fecha_vencimiento"
            type="date"
            value={formulario.fecha_vencimiento}
            onChange={manejarCambio}
          />

          <button className="boton" type="submit" disabled={guardando}>
            {guardando
              ? 'Guardando...'
              : idEdicion === null
                ? 'Registrar producto'
                : 'Guardar cambios'}
          </button>

          {idEdicion !== null && (
            <button
              className="boton boton-secundario"
              type="button"
              onClick={cancelarEdicion}
            >
              Cancelar edición
            </button>
          )}
        </form>
      </section>

      <section className="tarjeta">
        <h2>Productos registrados</h2>

        {!cargando && !error && productosBajoStock.length > 0 && (
          <aside className="alerta-stock" role="alert">
            <div>
              <strong>
                Atención: {productosBajoStock.length} producto
                {productosBajoStock.length === 1 ? '' : 's'} por reponer
              </strong>
              <p>Se resaltan los productos con 3 unidades o menos, o al llegar al mínimo configurado.</p>
            </div>
            <ul>
              {productosBajoStock.map((producto) => (
                <li key={producto.id}>
                  {producto.nombre}: {producto.cantidad} disponible
                  {producto.cantidad === 1 ? '' : 's'}; aviso en {umbralAviso(producto)}
                </li>
              ))}
            </ul>
          </aside>
        )}

        {cargando ? (
          <p>Cargando inventario...</p>
        ) : productos.length === 0 ? (
          <p>Aún no hay productos registrados.</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla-productos">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Proveedor</th>
                  <th>Existencias</th>
                  <th>Precio</th>
                  <th>Vencimiento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((producto) => {
                  const stockBajo =
                    Number(producto.cantidad) <= umbralAviso(producto)
                  return (
                    <tr key={producto.id} className={stockBajo ? 'producto-stock-bajo' : undefined}>
                      <td data-label="Código">{producto.codigo}</td>
                    <td data-label="Producto">
  <button
    className="nombre-mascota-enlace"
    type="button"
    aria-expanded={productoSeleccionadoId === producto.id}
    onClick={() =>
      setProductoSeleccionadoId(
        productoSeleccionadoId === producto.id ? null : producto.id,
      )
    }
  >
    {producto.nombre}
  </button>
</td>
                      <td data-label="Categoría">{producto.categoria}</td>
                      <td data-label="Proveedor">{producto.proveedor}</td>
                      <td data-label="Existencias">
                        {producto.cantidad}
                        {stockBajo && (
                          <strong className="estado-stock bajo-stock">
                            Reponer
                          </strong>
                        )}
                      </td>
                      <td data-label="Precio">
                        {Number(producto.precio).toLocaleString('es-CO', {
                          style: 'currency',
                          currency: 'COP',
                        })}
                      </td>
                      <td data-label="Vencimiento">
                        {producto.fecha_vencimiento || 'No aplica'}
                      </td>
                      <td data-label="Acciones">
                        <div className="acciones-tabla">
                          <button
                            className="boton boton-secundario"
                            type="button"
                            onClick={() => iniciarEdicion(producto)}
                          >
                            Editar
                          </button>
                          <button
                            className="boton"
                            type="button"
                            onClick={() => manejarEliminacion(producto)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
                      </table>
          </div>
        )}

        {productoSeleccionado && (
          <section className="ficha-mascota">
            <h2>Ficha del producto</h2>

            <dl className="ficha-campos">
              <div>
                <dt>Nombre</dt>
                <dd>{productoSeleccionado.nombre}</dd>
              </div>
              <div>
                <dt>Código</dt>
                <dd>{productoSeleccionado.codigo}</dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{productoSeleccionado.categoria}</dd>
              </div>
              <div>
                <dt>Proveedor</dt>
                <dd>{productoSeleccionado.proveedor}</dd>
              </div>
              <div>
                <dt>Descripción</dt>
                <dd>{productoSeleccionado.descripcion || 'Sin descripción'}</dd>
              </div>
              <div>
                <dt>Existencias</dt>
                <dd>{productoSeleccionado.cantidad}</dd>
              </div>
              <div>
                <dt>Stock mínimo</dt>
                <dd>{productoSeleccionado.stock_minimo}</dd>
              </div>
              <div>
                <dt>Precio</dt>
                <dd>
                  {Number(productoSeleccionado.precio).toLocaleString('es-CO', {
                    style: 'currency',
                    currency: 'COP',
                  })}
                </dd>
              </div>
              <div>
                <dt>Fecha de ingreso</dt>
                <dd>{productoSeleccionado.fecha_ingreso}</dd>
              </div>
              <div>
                <dt>Fecha de vencimiento</dt>
                <dd>{productoSeleccionado.fecha_vencimiento || 'No aplica'}</dd>
              </div>
            </dl>

            <button
              className="boton boton-secundario"
              type="button"
              onClick={() => setProductoSeleccionadoId(null)}
            >
              Cerrar ficha
            </button>
          </section>
        )}
      </section>

      <nav className="acciones" aria-label="Navegación">
        <Link to="/inicio" className="boton boton-secundario">
          Volver al inicio
        </Link>
      </nav>
    </main>
  )
}

export default Productos
