import { useState } from 'react';
import { FiDollarSign, FiUser, FiFileText, FiPlus } from 'react-icons/fi';
import api from '../api/axiosClient';

const RegistroMovimiento = ({ onMovimientoCreado }) => {
  const [formData, setFormData] = useState({
    cuit: '',
    monto: '',
    tipo: 'ACREDITACION',
    descripcion: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/transacciones/manual', {
        ...formData,
        monto: parseFloat(formData.monto)
      });
      
      setFormData({
        cuit: '',
        monto: '',
        tipo: 'ACREDITACION',
        descripcion: ''
      });

      if (onMovimientoCreado) {
        onMovimientoCreado();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el movimiento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registro-movimiento">
      <h3>Registrar Movimiento Manual</h3>
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>
            <FiUser /> CUIT del Cliente
          </label>
          <input
            type="text"
            name="cuit"
            value={formData.cuit}
            onChange={handleChange}
            placeholder="Ingrese el CUIT"
            required
          />
        </div>

        <div className="form-group">
          <label>
            <FiDollarSign /> Monto
          </label>
          <input
            type="number"
            name="monto"
            value={formData.monto}
            onChange={handleChange}
            placeholder="Monto"
            step="0.01"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label>Tipo de Movimiento</label>
          <select
            name="tipo"
            value={formData.tipo}
            onChange={handleChange}
            required
          >
            <option value="ACREDITACION">Acreditación</option>
            <option value="DEBITO">Débito</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            <FiFileText /> Descripción
          </label>
          <textarea
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            placeholder="Descripción del movimiento"
            rows="3"
          />
        </div>

        <button type="submit" className="action-btn" disabled={loading}>
          <FiPlus /> {loading ? 'Procesando...' : 'Registrar Movimiento'}
        </button>
      </form>
    </div>
  );
};

export default RegistroMovimiento;
