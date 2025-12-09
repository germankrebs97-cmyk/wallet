# billetera-wallet-definitiva

Proyecto básico de Wallet con Backend Node.js + MySQL y Frontend React.

Pasos para levantar:

1. Backend:
   - Copiar `.env` y ajustar credenciales.
   - Ejecutar `npm install` dentro de `backend`.
   - Crear la base de datos: `mysql -u root -p < backend/init.sql`
   - Ejecutar `npm start` en `backend`.

2. Frontend:
   - Entrar a `frontend`, ejecutar `npm install`.
   - Ejecutar `npm run dev` para levantar Vite.

El proyecto incluye endpoints básicos: registro, verificación por token, login, creación y aprobación de movimientos.
