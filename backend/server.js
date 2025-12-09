import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import transaccionesRoutes from './routes/transaccionesRoutes.js';
import clientesRoutes from './routes/clientes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/transacciones', transaccionesRoutes);
app.use('/api/clientes', clientesRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`Servidor backend corriendo en puerto ${port}`)
);
