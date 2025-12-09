import { Router } from 'express';
import { listarClientes, obtenerClientePorCuit } from '../controllers/clientesController.js';

const router = Router();

// Obtener todos los clientes
router.get('/', listarClientes);

// Obtener un cliente por CUIT
router.get('/:cuit', obtenerClientePorCuit);

export default router;
