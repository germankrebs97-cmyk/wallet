import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <header className="home-header">
        <div className="logo">
          <h1>Wallet App</h1>
        </div>
        <nav className="auth-buttons">
          <Link to="/login" className="btn btn-outline">Iniciar Sesión</Link>
          <Link to="/register" className="btn btn-primary">Registrarse</Link>
        </nav>
      </header>

      <main className="hero">
        <h1>Tu billetera digital segura</h1>
        <h3>Gestiona tus finanzas de manera fácil, rápida y segura desde cualquier lugar.</h3>
        
        <div className="features-container">
          <h2>Características principales</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Pagos Rápidos</h3>
              <p>Realiza transferencias al instante a cualquier usuario.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Seguridad</h3>
              <p>Tus fondos están protegidos con tecnología de encriptación avanzada.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Estadísticas</h3>
              <p>Visualiza tus gastos e ingresos en tiempo real.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-logo">Wallet App</div>
          <div className="footer-links">
            <Link to="/about">Acerca de</Link>
            <Link to="/contact">Contacto</Link>
            <Link to="/privacy">Privacidad</Link>
            <Link to="/terms">Términos</Link>
          </div>
          <div className="footer-copyright">
            © 2025 Wallet App. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
