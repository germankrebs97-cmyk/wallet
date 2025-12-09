import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiRefreshCw, FiCheck, FiEye, FiLogOut, FiPlus, FiSearch, FiUsers, FiDollarSign, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import api from '../api/axiosClient';
import RegistroMovimiento from '../components/RegistroMovimiento';
import './Admin/Admin.css';

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [movimientos, setMovimientos] = useState({
    data: [],
    pagination: { total: 0, limit: 10, offset: 0 }
  });
  const [filtros, setFiltros] = useState({
    cuit: '',
    fechaDesde: '',
    fechaHasta: ''
  });
  const [loading, setLoading] = useState(false);
  const [showRegistro, setShowRegistro] = useState(false);
  const [userRol, setUserRol] = useState('admin');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0
  });
  
  // Nuevos estados para la pestaña de clientes
  const [clientes, setClientes] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [movimientosCliente, setMovimientosCliente] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(false);
  const [cargandoMovimientos, setCargandoMovimientos] = useState(false);

  const fetchMovimientos = async (nuevosFiltros = null) => {
    try {
      setLoading(true);
      const filtrosActuales = nuevosFiltros !== null ? nuevosFiltros : filtros;
      
      const params = new URLSearchParams();
      if (filtrosActuales.cuit) params.append('cuit', filtrosActuales.cuit);
      if (filtrosActuales.fechaDesde) params.append('fechaDesde', filtrosActuales.fechaDesde);
      if (filtrosActuales.fechaHasta) params.append('fechaHasta', filtrosActuales.fechaHasta);
      
      const res = await api.get(`/transacciones?${params.toString()}`);
      
      setMovimientos({
        data: res.data.data || [],
        pagination: res.data.pagination || { total: 0, limit: 10, offset: 0 }
      });
      
      // Actualizar estadísticas
      const total = res.data.pagination?.total || 0;
      const pending = res.data.data?.filter(m => m.estado === 'PENDIENTE').length || 0;
      setStats({
        total,
        pending,
        completed: total - pending
      });
    } catch (error) {
      console.error('Error al cargar movimientos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovimientos();
    fetchClientes(); // Cargar clientes al montar el componente
  }, []);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFiltroSubmit = (e) => {
    e.preventDefault();
    fetchMovimientos(filtros);
  };

  const limpiarFiltros = () => {
    const filtrosIniciales = { cuit: '', fechaDesde: '', fechaHasta: '' };
    setFiltros(filtrosIniciales);
    fetchMovimientos(filtrosIniciales);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleApprove = async (id) => {
    try {
      await api.post('/transacciones/aprobar', { id, aprobador: 'admin' });
      await fetchMovimientos(); // Actualizar datos después de aprobar
    } catch (error) {
      console.error('Error al aprobar transacción:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const verDetalleMovimiento = (id) => {
    // Implementar lógica para ver detalles del movimiento
  };

  const aprobarMovimiento = async (id) => {
    try {
      await api.post('/transacciones/aprobar', { id, aprobador: 'admin' });
      fetchMovimientos(); // Actualizar la lista después de aprobar
    } catch (error) {
      console.error('Error al aprobar movimiento:', error);
    }
  };

  // Función para cargar la lista de clientes
  const fetchClientes = async () => {
    try {
      setCargandoClientes(true);
      console.log('Solicitando datos de clientes...');
      const response = await api.get('/clientes');
      console.log('Respuesta del servidor:', response);
      
      // Verificar si la respuesta es exitosa y tiene datos
      if (!response.data || !response.data.data) {
        console.error('No se recibieron datos en la respuesta o formato incorrecto');
        return;
      }
      
      // Asegurarse de que data es un array antes de usar map
      const datosClientes = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
      
      const clientesFormateados = datosClientes.map(cliente => ({
        id: cliente.id,
        cuit: cliente.cuit,
        nombre: cliente.nombre || cliente.razon_social || 'Cliente sin nombre',
        email: '', 
        saldo: 0,
        retiroAutomatico: cliente.config_retiro_automatico || false
      }));
      
      console.log('Clientes formateados:', clientesFormateados);
      setClientes(clientesFormateados);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      // Opcional: Mostrar mensaje de error al usuario
    } finally {
      setCargandoClientes(false);
    }
  };

  // Función para cargar los movimientos de un cliente
  const fetchMovimientosCliente = async (cuit) => {
    if (!cuit) return;
    
    try {
      setCargandoMovimientos(true);
      const { data } = await api.get(`/clientes/${cuit}/movimientos`);
      // Mapear los datos para que coincidan con la estructura esperada
      const movimientosFormateados = data.map(mov => ({
        id: mov.id,
        fecha: mov.fecha_creacion || mov.fecha,
        tipo: mov.tipo_movimiento || mov.tipo,
        monto: parseFloat(mov.monto) * (mov.tipo_movimiento === 'EGRESO' ? -1 : 1),
        estado: mov.estado || 'COMPLETADO',
        descripcion: mov.descripcion || 'Sin descripción',
        cuit: mov.cuit_cliente || cuit
      }));
      setMovimientosCliente(movimientosFormateados);
    } catch (error) {
      console.error('Error al cargar movimientos del cliente:', error);
    } finally {
      setCargandoMovimientos(false);
    }
  };

  // Función para manejar la selección de un cliente
  const handleSeleccionarCliente = (cliente) => {
    setClienteSeleccionado(cliente);
    fetchMovimientosCliente(cliente.cuit);
  };

  // Cargar clientes al montar el componente
  useEffect(() => {
    if (activeTab === 1) { // Solo cargar clientes si la pestaña está activa
      fetchClientes();
    }
  }, [activeTab]);

  // Formatear fecha
  const formatFecha = (fechaStr) => {
    const options = { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(fechaStr).toLocaleString('es-AR', options);
  };

  // Formatear moneda
  const formatMoneda = (monto) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Panel de Administración</h1>
        <button onClick={handleLogout} className="logout-btn">
          <FiLogOut /> Cerrar Sesión
        </button>
      </div>

      <Tabs selectedIndex={activeTab} onSelect={(index) => setActiveTab(index)}>
        <TabList>
          <Tab><FiDollarSign /> Movimientos</Tab>
          <Tab><FiUsers /> Clientes</Tab>
        </TabList>

        <TabPanel>
          <div className="filters">
            <form onSubmit={handleFiltroSubmit} className="filter-form">
              <div className="form-group">
                <label>Filtrar por CUIT:</label>
                <input
                  type="text"
                  name="cuit"
                  value={filtros.cuit}
                  onChange={handleFiltroChange}
                  placeholder="Ingrese CUIT"
                />
              </div>
              <div className="form-group">
                <label>Fecha desde:</label>
                <input
                  type="date"
                  name="fechaDesde"
                  value={filtros.fechaDesde}
                  onChange={handleFiltroChange}
                />
              </div>
              <div className="form-group">
                <label>Fecha hasta:</label>
                <input
                  type="date"
                  name="fechaHasta"
                  value={filtros.fechaHasta}
                  onChange={handleFiltroChange}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  <FiSearch /> Buscar
                </button>
                <button type="button" onClick={limpiarFiltros} className="btn btn-secondary">
                  Limpiar filtros
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegistro(true)}
                  className="btn btn-success"
                >
                  <FiPlus /> Nuevo Movimiento
                </button>
              </div>
            </form>
          </div>

          <div className="transactions-container">
            <div className="table-header">
              <h2>Movimientos de Clientes</h2>
              <div className="table-actions">
                <span className="total-count">
                  Mostrando {movimientos.data.length} de {movimientos.pagination.total} movimientos
                </span>
              </div>
            </div>
            
            <div className="table-responsive">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Descripción</th>
                    <th>Tipo</th>
                    <th>Monto</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.data.length > 0 ? (
                    movimientos.data.map((mov) => (
                      <tr key={mov.id}>
                        <td>{mov.id}</td>
                        <td>{new Date(mov.created_at).toLocaleString()}</td>
                        <td>
                          <div className="client-info">
                            <div className="client-name">{mov.nombre_cliente || 'Cliente'}</div>
                            <div className="client-cuit">{mov.cuit}</div>
                          </div>
                        </td>
                        <td>{mov.descripcion || 'Sin descripción'}</td>
                        <td>
                          <span className={`tipo-movimiento ${mov.tipo.toLowerCase()}`}>
                            {mov.tipo}
                          </span>
                        </td>
                        <td className={`amount ${mov.tipo === 'ACREDITACION' ? 'text-success' : 'text-danger'}`}>
                          {mov.tipo === 'ACREDITACION' ? '+' : '-'}{formatCurrency(mov.montoBruto)}
                        </td>
                        <td>
                          <span className={`status-badge ${mov.estado.toLowerCase()}`}>
                            {mov.estado}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn-icon" 
                            title="Ver detalles"
                            onClick={() => verDetalleMovimiento(mov.id)}
                          >
                            <FiEye />
                          </button>
                          {mov.estado === 'PENDIENTE' && (
                            <button 
                              className="btn-icon success" 
                              title="Aprobar movimiento"
                              onClick={() => aprobarMovimiento(mov.id)}
                            >
                              <FiCheck />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="no-results">
                        No se encontraron movimientos con los filtros actuales
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          {movimientos.pagination.total > movimientos.pagination.limit && (
            <div className="pagination">
              <button 
                disabled={movimientos.pagination.offset === 0}
                onClick={() => {
                  const newOffset = Math.max(0, movimientos.pagination.offset - movimientos.pagination.limit);
                  fetchMovimientos({ ...filtros, offset: newOffset });
                }}
              >
                Anterior
              </button>
              <span>
                Página {Math.floor(movimientos.pagination.offset / movimientos.pagination.limit) + 1} de {Math.ceil(movimientos.pagination.total / movimientos.pagination.limit)}
              </span>
              <button 
                disabled={movimientos.pagination.offset + movimientos.pagination.limit >= movimientos.pagination.total}
                onClick={() => {
                  const newOffset = movimientos.pagination.offset + movimientos.pagination.limit;
                  fetchMovimientos({ ...filtros, offset: newOffset });
                }}
              >
                Siguiente
              </button>
            </div>
          )}
        </TabPanel>

        <TabPanel>
          <div className="clientes-container">
            <div className="clientes-lista">
              <h3>Lista de Clientes</h3>
              {cargandoClientes ? (
                <div className="loading-clients">Cargando clientes...</div>
              ) : clientes.length > 0 ? (
                <div className="clientes-grid">
                  {clientes.map((cliente) => (
                    <div 
                      key={cliente.id} 
                      className={`cliente-card ${clienteSeleccionado?.id === cliente.id ? 'cliente-seleccionado' : ''}`}
                      onClick={() => handleSeleccionarCliente(cliente)}
                    >
                      <div className="cliente-header">
                        <h4 className="cliente-nombre">{cliente.nombre}</h4>
                        <span className="cliente-cuit">{cliente.cuit}</span>
                      </div>
                      
                      <div className="cliente-info">
                        <div className="cliente-info-item">
                          <FiDollarSign />
                          <span>Saldo: <strong>{formatMoneda(cliente.saldo)}</strong></span>
                        </div>
                        <div className="cliente-info-item">
                          <FiUsers />
                          <span>ID: <code>{cliente.id}</code></span>
                        </div>
                        <div className={`retiro-automatico ${cliente.retiroAutomatico ? 'retiro-activo' : 'retiro-inactivo'}`}>
                          {cliente.retiroAutomatico ? (
                            <>
                              <FiCheckCircle /> Retiro Automático
                            </>
                          ) : (
                            <>
                              <FiXCircle /> Retiro Manual
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="cliente-acciones">
                        <button 
                          className="btn-ver-movimientos"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSeleccionarCliente(cliente);
                            fetchMovimientosCliente(cliente.cuit);
                          }}
                        >
                          <FiEye size={14} /> Ver Movimientos
                        </button>
                        <button 
                          className="btn-editar"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Función para editar cliente (puedes implementarla más adelante)
                            console.log('Editar cliente:', cliente.id);
                          }}
                        >
                          <FiPlus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-clients">No se encontraron clientes registrados</div>
              )}
            </div>
            
            {clienteSeleccionado && (
              <div className="movimientos-cliente">
                <h3>Movimientos de {clienteSeleccionado.nombre}</h3>
                <div className="table-responsive">
                  <table className="transactions-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Fecha</th>
                        <th>Descripción</th>
                        <th>Tipo</th>
                        <th>Monto</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
              {movimientos.data.length > 0 ? (
                movimientos.data.map((mov) => (
                  <tr key={mov.id}>
                    <td>{mov.id}</td>
                    <td>{new Date(mov.created_at).toLocaleString()}</td>
                    <td>
                      <div className="client-info">
                        <div className="client-name">{mov.nombre_cliente || 'Cliente'}</div>
                        <div className="client-cuit">{mov.cuit}</div>
                      </div>
                    </td>
                    <td>{mov.descripcion || 'Sin descripción'}</td>
                    <td>
                      <span className={`tipo-movimiento ${mov.tipo.toLowerCase()}`}>
                        {mov.tipo}
                      </span>
                    </td>
                    <td className={`amount ${mov.tipo === 'ACREDITACION' ? 'text-success' : 'text-danger'}`}>
                      {mov.tipo === 'ACREDITACION' ? '+' : '-'}{formatCurrency(mov.montoBruto)}
                    </td>
                    <td>
                      <span className={`status-badge ${mov.estado.toLowerCase()}`}>
                        {mov.estado}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn-icon" 
                        title="Ver detalles"
                        onClick={() => verDetalleMovimiento(mov.id)}
                      >
                        <FiEye />
                      </button>
                      {mov.estado === 'PENDIENTE' && (
                        <button 
                          className="btn-icon success" 
                          title="Aprobar movimiento"
                          onClick={() => aprobarMovimiento(mov.id)}
                        >
                          <FiCheck />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-results">
                    No se encontraron movimientos con los filtros actuales
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {movimientos.pagination.total > movimientos.pagination.limit && (
            <div className="pagination">
              <button 
                disabled={movimientos.pagination.offset === 0}
                onClick={() => {
                  const newOffset = Math.max(0, movimientos.pagination.offset - movimientos.pagination.limit);
                  fetchMovimientosCliente(clienteSeleccionado.cuit, { ...filtros, offset: newOffset });
                }}
              >
                Anterior
              </button>
              <span>
                Página {Math.floor(movimientos.pagination.offset / movimientos.pagination.limit) + 1} de {Math.ceil(movimientos.pagination.total / movimientos.pagination.limit)}
              </span>
              <button 
                disabled={movimientos.pagination.offset + movimientos.pagination.limit >= movimientos.pagination.total}
                onClick={() => {
                  const newOffset = movimientos.pagination.offset + movimientos.pagination.limit;
                  fetchMovimientosCliente(clienteSeleccionado.cuit, { ...filtros, offset: newOffset });
                }}
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      </div>
    )}
  </div>
</TabPanel>
</Tabs>
</div>
  );
}
