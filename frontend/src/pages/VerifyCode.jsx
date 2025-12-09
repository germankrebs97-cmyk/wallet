import { useState } from 'react';
import api from '../api/axiosClient';
import { useSearchParams } from 'react-router-dom';

export default function VerifyCode() {
  const [token, setToken] = useState('');
  const [params] = useSearchParams();
  const email = params.get('email');
  const [error, setError] = useState('');

  const verify = async (e)=>{
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/verify', { email, token });
      window.location.href = '/login';
    } catch (err) {
      setError(err.response?.data?.msg || 'Error');
    }
  }

  return (
    <div className="container">
      <form className="card" onSubmit={verify}>
        <h2>Verificar Cuenta</h2>
        {email && <div className="muted">Verificando: {email}</div>}
        {error && <div className="error">{error}</div>}
        <input placeholder="Código de 4 dígitos" value={token} onChange={(e)=>setToken(e.target.value)}/>
        <button>Confirmar</button>
      </form>
    </div>
  );
}
