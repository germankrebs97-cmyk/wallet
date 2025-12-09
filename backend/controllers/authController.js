import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { db } from '../config/db.js';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  }
});

export const register = async (req, res) => {
  try {
    const { nombre, apellido, cuit, email, password } = req.body;

    if (!nombre || !apellido || !cuit || !email || !password) {
      return res.status(400).json({ ok: false, msg: 'Faltan datos' });
    }

    const passRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!passRegex.test(password)) {
      return res.status(400).json({ ok: false, msg: 'Contraseña no cumple requisitos' });
    }

    // Verificar si el usuario ya existe en users o clientes
    const [userExists] = await db.query(
      'SELECT id FROM users WHERE email = ? OR cuit = ?',
      [email, cuit]
    );
    
    const [clientExists] = await db.query(
      'SELECT id FROM clientes WHERE cuit = ?',
      [cuit]
    );
    
    if (userExists.length || clientExists.length) {
      return res.status(409).json({ ok: false, msg: 'Usuario ya existe' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const token = Math.floor(1000 + Math.random() * 9000).toString();
    const now = new Date();

    // Si el CUIT es 20402172054, registrar como administrador en users
    if (cuit === '20402172054') {
      await db.query(
        'INSERT INTO users (nombre, apellido, cuit, email, password, token, token_created_at, verificado, es_admin) VALUES (?,?,?,?,?,?,?,0,1)',
        [nombre, apellido, cuit, email, hashed, token, now]
      );
    } else {
      // Para otros CUITs, registrar como cliente en la tabla clientes
      await db.query(
        'INSERT INTO clientes (cuit, razon_social) VALUES (?, ?)',
        [cuit, `${nombre} ${apellido}`]
      );
      
      // También crear un usuario con rol de cliente
      await db.query(
        'INSERT INTO users (nombre, apellido, cuit, email, password, token, token_created_at, verificado, es_admin) VALUES (?,?,?,?,?,?,?,0,0)',
        [nombre, apellido, cuit, email, hashed, token, now]
      );
    }

    try {
      const info = await transporter.sendMail({
        from: `Wallet App <${process.env.MAIL_USER}>`,
        to: email,
        subject: 'Código de verificación',
        text: `Tu código es ${token}. Vence en 1 hora.`
      });
      console.log('Mensaje enviado: %s', info.messageId);
      res.json({ ok: true, msg: 'Registrado exitosamente. Verifica tu correo.' });
    } catch (mailError) {
      console.error('Error al enviar el correo:', mailError);
      // Si falla el envío, eliminamos el usuario recién creado
      await db.query('DELETE FROM users WHERE email = ?', [email]);
      if (cuit !== '20402172054') {
        await db.query('DELETE FROM clientes WHERE cuit = ?', [cuit]);
      }
      return res.status(500).json({ 
        ok: false, 
        msg: 'Error al enviar el correo de verificación',
        debug: process.env.NODE_ENV === 'development' ? mailError.message : undefined
      });
    }

  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};

export const verify = async (req, res) => {
  try {
    const { email, token } = req.body;
    if (!email || !token) return res.status(400).json({ ok: false, msg: 'Faltan datos' });

    const [rows] = await db.query(
      'SELECT id, token_created_at FROM users WHERE email = ? AND token = ?',
      [email, token]
    );

    if (!rows.length) return res.status(400).json({ ok: false, msg: 'Token inválido' });

    const created = rows[0].token_created_at;
    const diff = (new Date() - new Date(created)) / (1000 * 60 * 60);
    if (diff > 1) return res.status(400).json({ ok: false, msg: 'Token vencido' });

    await db.query(
      'UPDATE users SET verificado = 1, token = NULL, token_created_at = NULL WHERE email = ?',
      [email]
    );

    res.json({ ok: true });

  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ ok: false, msg: 'Faltan datos' });

    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    if (!rows.length)
      return res.status(404).json({ ok: false, msg: 'No encontrado' });

    const user = rows[0];
    if (!user.verificado)
      return res.status(403).json({ ok: false, msg: 'Cuenta no verificada' });

    const okPass = await bcrypt.compare(password, user.password);
    if (!okPass)
      return res.status(401).json({ ok: false, msg: 'Contraseña incorrecta' });

    const token = jwt.sign(
      { id: user.id, cuit: user.cuit },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    if (user.cuit === '20402172054') {
      return res.json({
        ok: true,
        token,
        role: 'admin',
        redirect: '/admin',
        cuit: user.cuit
      });
    }

    // CUIT normal → wallet cliente
    return res.json({
      ok: true,
      token,
      role: 'cliente',
      redirect: '/wallet',
      cuit: user.cuit
    });

  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: e.message });
  }
};
