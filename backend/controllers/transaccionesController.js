import { db } from '../config/db.js';

export const crearCupon = async (req, res) => {
  try {
    const { cuit, sucursal, terminal, montoBruto = 0, arancel = 0, ajuste = 0, comision = 0 } = req.body;

    if (!cuit) return res.status(400).json({ ok: false, msg: 'Falta CUIT' });

    const neto = Number(montoBruto) - Number(arancel) - Number(ajuste) - Number(comision);

    const [result] = await db.query(
      'INSERT INTO movimientos (cuit, sucursal, terminal, montoBruto, arancel, ajuste, comision, neto, estado, created_at) VALUES (?,?,?,?,?,?,?,?,?,NOW())',
      [cuit, sucursal, terminal, montoBruto, arancel, ajuste, comision, neto, 'PENDIENTE']
    );

    res.json({ ok: true, id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};

export const listarMovimientos = async (req, res) => {
  try {
    const { cuit, limit = 100, offset = 0 } = req.query;
    let sql = `
      SELECT m.*, c.razon_social as nombre_cliente 
      FROM movimientos m
      LEFT JOIN clientes c ON m.cuit = c.cuit
    `;
    const params = [];
    
    if (cuit) {
      sql += ' WHERE m.cuit = ?';
      params.push(cuit);
    }
    
    // Ordenar por fecha más reciente primero
    sql += ' ORDER BY m.created_at DESC';
    
    // Agregar límite y offset para paginación
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    // Obtener el conteo total para paginación
    let countSql = 'SELECT COUNT(*) as total FROM movimientos';
    const countParams = [];
    
    if (cuit) {
      countSql += ' WHERE cuit = ?';
      countParams.push(cuit);
    }
    
    const [[{ total }]] = await db.query(countSql, countParams);
    const [rows] = await db.query(sql, params);
    
    res.json({ 
      ok: true, 
      data: rows,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};

export const aprobarMovimiento = async (req, res) => {
  try {
    const { id, aprobador } = req.body;
    if (!id) return res.status(400).json({ ok: false, msg: 'Falta id' });

    await db.query('UPDATE movimientos SET estado = ?, aprobador = ?, aprobada_at = NOW() WHERE id = ?', ['APROBADO', aprobador || null, id]);

    const [rows] = await db.query('SELECT * FROM movimientos WHERE id = ?', [id]);
    const mov = rows[0];

    await db.query(
      'INSERT INTO wallet_movements (cuit, movimiento_id, monto, tipo, created_at) VALUES (?,?,?,?,NOW())',
      [mov.cuit, mov.id, mov.neto, 'ACREDITACION']
    );

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};

export const crearMovimientoManual = async (req, res) => {
  try {
    const { cuit, monto, descripcion, tipo } = req.body;
    
    if (!cuit || !monto || !tipo) {
      return res.status(400).json({ ok: false, msg: 'Faltan campos requeridos' });
    }

    const [result] = await db.query(
      'INSERT INTO movimientos (cuit, montoBruto, neto, descripcion, tipo, estado, created_at) VALUES (?,?,?,?,?,?,NOW())',
      [cuit, monto, monto, descripcion || 'Movimiento manual', tipo, 'APROBADO']
    );

    // Si es un movimiento de acreditación, actualizar el saldo
    if (tipo === 'ACREDITACION') {
      await db.query(
        'INSERT INTO wallet_movements (cuit, movimiento_id, monto, tipo, created_at) VALUES (?,?,?,?,NOW())',
        [cuit, result.insertId, monto, 'ACREDITACION']
      );
    }

    res.json({ ok: true, id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};
