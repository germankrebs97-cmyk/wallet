import { useEffect, useState } from 'react';
import { FiDollarSign, FiRefreshCw, FiArrowUpRight, FiArrowDownLeft, FiLogOut } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import './Wallet/Wallet.css';

export default function Wallet() {
  const [movs, setMovs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        // Obtener datos del usuario y transacciones
        const [userRes, transRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/transacciones')
        ]);

        setUserData(userRes.data);
        
        const transactions = transRes.data.rows || [];
        setMovs(transactions);
        
        // Calcular saldo total (suma de montos netos de transacciones aprobadas)
        const total = transactions
          .filter(t => t.estado === 'APROBADA')
          .reduce((sum, t) => sum + parseFloat(t.neto || 0), 0);
          
        setBalance(total);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    const options = { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('es-AR', options);
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      const [userRes, transRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/transacciones')
      ]);
      
      setUserData(userRes.data);
      setMovs(transRes.data.rows || []);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

    const handleTransacciones = () => {
    navigate('/transacciones');
  };

  const getTransactionIcon = (type) => {
    return type === 'INGRESO' ? (
      <FiArrowDownLeft className="transaction-icon income" />
    ) : (
      <FiArrowUpRight className="transaction-icon expense" />
    );
  };

  return (
    <div className="wallet-container">
      <div className="wallet-header">
        <div>
          <h1 className="wallet-title">Mi Billetera</h1>
          <p className="welcome-text">Bienvenido, {userData.nombre || 'Usuario'}</p>
        </div>
        <div className="header-actions">
          <button 
            onClick={handleRefresh} 
            className="refresh-btn"
            disabled={loading}
          >
            <FiRefreshCw className={loading ? 'spinning' : ''} />
            {loading ? ' Actualizando...' : ' Actualizar'}
          </button>
          <button 
            onClick={handleLogout} 
            className="logout-btn"
            title="Cerrar sesión"
          >
            <FiLogOut /> Cerrar sesión
          </button>
        </div>
      </div>

      <div className="balance-card">
        <div className="balance-header">
          <h3>Saldo Disponible</h3>
          <FiDollarSign className="balance-icon" />
        </div>
        <p className="balance-amount">{formatCurrency(balance)}</p>
        <div className="balance-details">
          <span className="detail-item">
            <FiArrowDownLeft className="detail-icon income" />
            Ingresos: {formatCurrency(balance)}
          </span>
          <span className="detail-item">
            <FiArrowUpRight className="detail-icon expense" />
            Egresos: {formatCurrency(0)}
          </span>
        </div>
      </div>

      <div className="transactions-section">
        <div className="section-header">
          <h2>Últimas Transacciones</h2>
          <button className="action-btn" onClick={handleTransacciones}>
            Ver todas
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <FiRefreshCw className="loading-icon spinning" />
            <p>Cargando transacciones...</p>
          </div>
        ) : movs.length === 0 ? (
          <div className="empty-state">
            <p>No hay transacciones para mostrar</p>
          </div>
        ) : (
          <div className="transactions-list">
            {movs.slice(0, 5).map((mov) => (
              <div key={mov.id} className="transaction-item">
                <div className="transaction-icon-container">
                  {getTransactionIcon(mov.tipo || 'INGRESO')}
                </div>
                <div className="transaction-details">
                  <div className="transaction-header">
                    <span className="transaction-title">
                      {mov.descripcion || 'Transacción sin descripción'}
                    </span>
                    <span className={`transaction-amount ${mov.tipo === 'INGRESO' ? 'income' : 'expense'}`}>
                      {mov.tipo === 'INGRESO' ? '+' : '-'}{formatCurrency(mov.montoBruto || 0)}
                    </span>
                  </div>
                  <div className="transaction-footer">
                    <span className="transaction-date">{formatDate(mov.fecha || new Date())}</span>
                    <span className={`status-badge ${mov.estado?.toLowerCase()}`}>
                      {mov.estado || 'PENDIENTE'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
