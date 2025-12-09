import { useState, useEffect } from 'react';
import { FaArrowLeft, FaMoneyBillWave, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import api from '../api/axiosClient';
import '../styles/SolicitarRetiro.css';

export default function SolicitarRetiro() {
  const [monto, setMonto] = useState('');
  const [cuentaDestino, setCuentaDestino] = useState('');
  const [saldoDisponible, setSaldoDisponible] = useState(0);
  const [tipoCuenta, setTipoCuenta] = useState('cbu');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cuentas, setCuentas] = useState([]);

  useEffect(() => {
    // Simular carga de datos del usuario
    const cargarDatos = async () => {
      try {
        // En producción, reemplazar con llamada real a la API
        // const { data } = await api.get('/usuario/saldo');
        // setSaldoDisponible(data.saldo);
        // setCuentas(data.cuentas);
        
        // Datos de ejemplo
        setSaldoDisponible(25000);
        setCuentas([
          { id: 1, tipo: 'cbu', numero: '***4567', banco: 'Banco Nación', alias: 'Cuenta Principal' },
          { id: 2, tipo: 'cvu', numero: '***8910', banco: 'Mercado Pago', alias: 'MP Personal' }
        ]);
        
        if (cuentas.length > 0) {
          setCuentaDestino(cuentas[0].id);
        }
      } catch (err) {
        setError('Error al cargar los datos. Intente nuevamente.');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones
    if (!monto || isNaN(monto) || parseFloat(monto) <= 0) {
      setError('Ingrese un monto válido');
      return;
    }

    if (parseFloat(monto) > saldoDisponible) {
      setError('El monto solicitado supera su saldo disponible');
      return;
    }

    if (!cuentaDestino) {
      setError('Seleccione una cuenta de destino');
      return;
    }

    try {
      setLoading(true);
      // En producción, descomentar para hacer la petición real
      // await api.post('/retiros/solicitar', { monto, cuentaDestino });
      
      // Simular éxito
      setSuccess(`Solicitud de retiro por $${parseFloat(monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })} procesada correctamente.`);
      setMonto('');
      
      // Actualizar saldo (en producción vendría de la respuesta de la API)
      setSaldoDisponible(prev => prev - parseFloat(monto));
      
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar la solicitud');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatearMoneda = (valor) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(valor);
  };

  if (loading && saldoDisponible === 0) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando información de su cuenta...</p>
      </div>
    );
  }

  return (
    <div className="contenedor-solicitud-retiro">
      <div className="encabezado">
        <Link to="/wallet" className="btn-volver">
          <FaArrowLeft /> Volver al Wallet
        </Link>
        <h1>Solicitar Retiro</h1>
      </div>

      <div className="resumen-saldo">
        <div className="tarjeta-saldo">
          <div className="etiqueta">Saldo Disponible</div>
          <div className="monto">{formatearMoneda(saldoDisponible)}</div>
          <div className="nota">* El retiro puede demorar hasta 24 horas hábiles</div>
        </div>
      </div>

      {error && (
        <div className="alerta error">
          <FaExclamationTriangle /> {error}
        </div>
      )}

      {success && (
        <div className="alerta exito">
          <FaCheckCircle /> {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="formulario-retiro">
        <div className="campo-formulario">
          <label htmlFor="monto">Monto a retirar</label>
          <div className="input-con-prefijo">
            <span className="prefijo">$</span>
            <input
              type="number"
              id="monto"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="0,00"
              step="0.01"
              min="0"
              disabled={loading}
            />
          </div>
          <div className="monto-minimo">Mínimo: {formatearMoneda(1000)}</div>
        </div>

        <div className="campo-formulario">
          <label>Método de retiro</label>
          <div className="opciones-metodo">
            <button 
              type="button"
              className={`opcion-metodo ${tipoCuenta === 'cbu' ? 'activo' : ''}`}
              onClick={() => setTipoCuenta('cbu')}
            >
              Transferencia Bancaria (CBU)
            </button>
            <button 
              type="button"
              className={`opcion-metodo ${tipoCuenta === 'cvu' ? 'activo' : ''}`}
              onClick={() => setTipoCuenta('cvu')}
            >
              Billetera Virtual (CVU)
            </button>
          </div>
        </div>

        <div className="campo-formulario">
          <label htmlFor="cuenta">Cuenta de destino</label>
          <select
            id="cuenta"
            value={cuentaDestino}
            onChange={(e) => setCuentaDestino(e.target.value)}
            disabled={loading || cuentas.length === 0}
          >
            {cuentas.length === 0 ? (
              <option value="">No hay cuentas registradas</option>
            ) : (
              cuentas
                .filter(cuenta => cuenta.tipo === tipoCuenta)
                .map(cuenta => (
                  <option key={cuenta.id} value={cuenta.id}>
                    {cuenta.alias} - {cuenta.banco} ({cuenta.numero})
                  </option>
                ))
            )}
          </select>
          <div className="enlace-agregar-cuenta">
            <Link to="/perfil/cuentas">+ Agregar nueva cuenta</Link>
          </div>
        </div>

        <div className="resumen-retiro">
          <div className="fila-resumen">
            <span>Monto a retirar:</span>
            <span>{monto ? formatearMoneda(parseFloat(monto)) : '$0,00'}</span>
          </div>
          <div className="fila-resumen comision">
            <span>Comisión (1%):</span>
            <span>-{monto ? formatearMoneda(parseFloat(monto) * 0.01) : '$0,00'}</span>
          </div>
          <div className="fila-resumen total">
            <span>Total a acreditar:</span>
            <span>{monto ? formatearMoneda(parseFloat(monto) * 0.99) : '$0,00'}</span>
          </div>
        </div>

        <div className="acciones-formulario">
          <button 
            type="submit" 
            className="btn-solicitar"
            disabled={loading || cuentas.length === 0}
          >
            {loading ? 'Procesando...' : 'Solicitar Retiro'}
          </button>
        </div>
      </form>

      <div className="seguimiento-retiros">
        <h3>Últimos retiros</h3>
        <div className="lista-retiros">
          <div className="retiro">
            <div className="fecha">15/11/2023</div>
            <div className="detalle">
              <div className="monto">$12,500.00</div>
              <div className="estado completado">Completado</div>
            </div>
            <div className="destino">Banco Nación (***4567)</div>
          </div>
          <div className="retiro">
            <div className="fecha">10/11/2023</div>
            <div className="detalle">
              <div className="monto">$8,200.00</div>
              <div className="estado completado">Completado</div>
            </div>
            <div className="destino">Mercado Pago (***8910)</div>
          </div>
          <div className="retiro">
            <div className="fecha">05/11/2023</div>
            <div className="detalle">
              <div className="monto">$15,000.00</div>
              <div className="estado rechazado">Rechazado</div>
            </div>
            <div className="destino">Banco Nación (***4567)</div>
          </div>
        </div>
        <div className="ver-todas">
          <Link to="/transacciones?tipo=retiro">Ver todas las transacciones</Link>
        </div>
      </div>
    </div>
  );
}
