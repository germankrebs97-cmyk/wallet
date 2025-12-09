// Register.jsx
import { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaKey, FaCheck, FaTimes, FaArrowLeft, FaUserPlus, FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axiosClient';
import '../../styles/Auth.css';

export default function Register() {
  const [form, setForm] = useState({ 
    nombre: '', 
    apellido: '', 
    cuit: '', 
    email: '', 
    password: '', 
    password2: '' 
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordValidations, setPasswordValidations] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false,
    match: false
  });

  useEffect(() => {
    // Validaciones de contraseña
    setPasswordValidations({
      length: form.password.length >= 8,
      uppercase: /[A-Z]/.test(form.password),
      number: /\d/.test(form.password),
      special: /[^A-Za-z0-9]/.test(form.password),
      match: form.password === form.password2 && form.password !== ''
    });
  }, [form.password, form.password2]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (form.password !== form.password2) {
      setError('Las contraseñas no coinciden');
      setIsLoading(false);
      return;
    }

    const passRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!passRegex.test(form.password)) {
      setError('La contraseña no cumple con los requisitos');
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/auth/register', {
        nombre: form.nombre,
        apellido: form.apellido,
        cuit: form.cuit,
        email: form.email,
        password: form.password
      });
      
      window.location.href = `/verify?email=${encodeURIComponent(form.email)}`;
    } catch (err) {
      setError(err.response?.data?.msg || 'Error en el registro');
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <Link to="/" className="back-home">
          <FaArrowLeft /> Volver al inicio
        </Link>
        
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        
        <form onSubmit={submit} className="auth-form"><br></br>
          <div className="form-row" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="nombre" className="form-label">Nombre</label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                className="form-control"
                placeholder="Tu nombre"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="apellido" className="form-label">Apellido</label>
              <input
                id="apellido"
                name="apellido"
                type="text"
                className="form-control"
                placeholder="Tu apellido"
                value={form.apellido}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="cuit" className="form-label">CUIT</label>
            <input
              id="cuit"
              name="cuit"
              type="text"
              className="form-control"
              placeholder="Sin guiones ni espacios"
              value={form.cuit}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email" className="form-label">Correo Electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              placeholder="tu@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                style={{ paddingRight: '40px' }}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#666',
                  cursor: 'pointer',
                  padding: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            <div className="password-requirements" style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
              <p style={{ margin: '0.5rem 0', color: '#b3b3cc' }}>La contraseña debe contener:</p>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ color: passwordValidations.length ? '#4caf50' : '#ff6b6b', marginRight: '0.5rem' }}>
                  {passwordValidations.length ? <FaCheck /> : <FaTimes />}
                </span>
                <span>Mínimo 8 caracteres</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ color: passwordValidations.uppercase ? '#4caf50' : '#ff6b6b', marginRight: '0.5rem' }}>
                  {passwordValidations.uppercase ? <FaCheck /> : <FaTimes />}
                </span>
                <span>Al menos una mayúscula</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ color: passwordValidations.number ? '#4caf50' : '#ff6b6b', marginRight: '0.5rem' }}>
                  {passwordValidations.number ? <FaCheck /> : <FaTimes />}
                </span>
                <span>Al menos un número</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ color: passwordValidations.special ? '#4caf50' : '#ff6b6b', marginRight: '0.5rem' }}>
                  {passwordValidations.special ? <FaCheck /> : <FaTimes />}
                </span>
                <span>Al menos un carácter especial</span>
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="password2" className="form-label">Confirmar Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password2"
                name="password2"
                type={showConfirmPassword ? "text" : "password"}
                className="form-control"
                placeholder="••••••••"
                value={form.password2}
                onChange={handleChange}
                required
                style={{ paddingRight: '40px' }}
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#666',
                  cursor: 'pointer',
                  padding: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.25rem' }}>
              <span style={{ color: passwordValidations.match ? '#4caf50' : '#ff6b6b', marginRight: '0.5rem' }}>
                {passwordValidations.match ? <FaCheck /> : <FaTimes />}
              </span>
              <span>Las contraseñas coinciden</span>
            </div>
          </div>
          
          <div className="form-group">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading || !Object.values(passwordValidations).every(v => v)}
            >
              {isLoading ? (
                "Creando cuenta..."
              ) : (
                <>
                  <FaUserPlus style={{ marginRight: '8px' }} />
                  Registrarse
                </>
              )}
            </button>
          </div>
          
          <div className="auth-footer">
            ¿Ya tienes una cuenta? <Link to="/login" className="auth-link">Inicia sesión</Link>
          </div>
        </form>
      </div>
    </div>
  );
}