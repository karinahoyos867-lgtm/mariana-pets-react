
import { Link } from 'react-router-dom'
import '../App.css'

function Inicio() {
  return (
    <main className="inicio-mp">
      <header className="inicio-header">
        <Link to="/inicio" className="inicio-logo">
          <span className="inicio-logo-icon">🐾</span>
          <span>Mariana <strong>Pets</strong></span>
        </Link>

     <nav className="inicio-nav" aria-label="Acceso de usuarios">
  <Link to="/acceso" className="inicio-login">
    Acceso de usuarios
  </Link>
</nav>
      </header>

      <section className="inicio-hero">
        <div className="inicio-hero-texto">
          <span className="inicio-etiqueta">TECNOLOGÍA Y AMOR ANIMAL</span>
          <h1>El bienestar de tus mascotas comienza aquí</h1>
          <p>
            Administra la información de tus compañeros peludos
            y organiza los productos de tu tienda en un solo lugar.
          </p>

          <div className="inicio-hero-botones">
  <a className="inicio-btn-principal" href="#servicios">
    Conocer nuestros servicios ↓
  </a>
</div>
        </div>

        <div className="inicio-hero-imagen">
          <img
            src="/mariana-pets-banner.png"
            alt="Identidad visual de Mariana Pets"
          />
        </div>
      </section>

    <section className="inicio-servicios" id="servicios">
        <div className="inicio-titulo-seccion">
          <span>NUESTROS SERVICIOS</span>
          <h2>Todo para el cuidado de tus mascotas</h2>
          <p>Herramientas sencillas para una gestión organizada.</p>
        </div>

        <div className="inicio-tarjetas">
          <article className="inicio-tarjeta">
            <span className="inicio-icono">🐶</span>
            <h3>Registro de mascotas</h3>
            <p>Registra y administra la información de tus mascotas.</p>
            <Link to="/registro">Registrar mascota →</Link>
          </article>

          <article className="inicio-tarjeta">
            <span className="inicio-icono">🐾</span>
            <h3>Consultar mascotas</h3>
            <p>Busca por nombre y consulta sus datos e historial de compras.</p>
            <Link to="/mascotas">Ver mascotas →</Link>
          </article>

          <article className="inicio-tarjeta">
            <span className="inicio-icono">🛍️</span>
            <h3>Inventario</h3>
            <p>Administra productos y recibe avisos de bajo stock.</p>
            <Link to="/productos">Gestionar productos →</Link>
          </article>
        </div>
      </section>

      <footer className="inicio-footer">
        <p>🐾 Mariana Pets · Tecnología, cuidado y amor por los animales.</p>
      </footer>
    </main>
  )
}

export default Inicio
