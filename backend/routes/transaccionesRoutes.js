import express from 'express';
import { crearCupon, listarMovimientos, aprobarMovimiento, crearMovimientoManual } from '../controllers/transaccionesController.js';
import { esAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/cupon', crearCupon);
router.get('/', listarMovimientos);
router.post('/aprobar', aprobarMovimiento);
router.post('/manual', esAdmin, crearMovimientoManual);

export default router;
