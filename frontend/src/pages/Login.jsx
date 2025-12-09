// Login.jsx
import { useState } from "react";
import { FaEye, FaEyeSlash, FaSignInAlt, FaArrowLeft } from "react-icons/fa";
import { Link } from "react-router-dom";
import api from "../api/axiosClient";
import "../styles/Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      
      if (data.role === 'admin') {
        window.location.href = "/admin";
      } else {
        window.location.href = "/wallet";
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Error de conexión');
      setIsLoading(false);
    }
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
        
        <form onSubmit={login} className="auth-form">
          <div className="form-group">
            <label htmlFor="email" className="form-label">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <div className="password-container">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          
          <div className="form-group">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                "Iniciando sesión..."
              ) : (
                <>
                  <FaSignInAlt style={{ marginRight: '8px' }} />
                  Iniciar Sesión
                </>
              )}
            </button>
          </div>
          
          <div className="auth-footer">
            ¿No tienes una cuenta? <Link to="/register" className="auth-link">Regístrate</Link>
          </div>
        </form>
      </div>
    </div>
  );
}