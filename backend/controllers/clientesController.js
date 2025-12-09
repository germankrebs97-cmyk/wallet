import { db } from '../config/db.js';

export const listarClientes = async (req, res) => {
  try {
    const [clientes] = await db.query(`
      SELECT 
        id, 
        cuit, 
        razon_social as nombre,
        config_retiro_automatico
      FROM clientes
      ORDER BY razon_social ASC
    `);
    
    res.json({ 
      ok: true, 
      data: clientes 
    });
  } catch (error) {
    console.error('Error al listar clientes:', error);
    res.status(500).json({ 
      ok: false, 
      error: 'Error al obtener la lista de clientes' 
    });
  }
};

export const obtenerClientePorCuit = async (req, res) => {
  try {
    const { cuit } = req.params;
    
    const [clientes] = await db.query(
      'SELECT id, cuit, razon_social as nombre, config_retiro_automatico FROM clientes WHERE cuit = ?', 
      [cuit]
    );
    
    if (clientes.length === 0) {
      return res.status(404).json({ 
        ok: false, 
        msg: 'Cliente no encontrado' 
      });
    }
    
    res.json({ 
      ok: true, 
      data: clientes[0] 
    });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    res.status(500).json({ 
      ok: false, 
      error: 'Error al obtener el cliente' 
    });
  }
};
