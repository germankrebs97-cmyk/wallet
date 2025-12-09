-- SQL inicial para crear tablas mínimas
CREATE DATABASE IF NOT EXISTS wallet_db;
USE wallet_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120),
  apellido VARCHAR(120),
  cuit VARCHAR(50),
  email VARCHAR(200) UNIQUE,
  password VARCHAR(255),
  token VARCHAR(10),
  token_created_at DATETIME,
  verificado TINYINT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cuit VARCHAR(50) UNIQUE,
  razon_social VARCHAR(255),
  config_retiro_automatico TINYINT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sucursales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT,
  nombre VARCHAR(255),
  direccion VARCHAR(255),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS terminales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sucursal_id INT,
  nombre VARCHAR(255),
  tipo VARCHAR(100),
  FOREIGN KEY (sucursal_id) REFERENCES sucursales(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS movimientos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cuit VARCHAR(50),
  sucursal VARCHAR(200),
  terminal VARCHAR(200),
  montoBruto DECIMAL(18,2),
  arancel DECIMAL(18,2),
  ajuste DECIMAL(18,2),
  comision DECIMAL(18,2),
  neto DECIMAL(18,2),
  estado VARCHAR(50),
  aprobador VARCHAR(200),
  aprobada_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wallet_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cuit VARCHAR(50),
  movimiento_id INT,
  monto DECIMAL(18,2),
  tipo VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS retiros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cuit VARCHAR(50),
  cbu VARCHAR(60),
  monto DECIMAL(18,2),
  estado VARCHAR(50),
  solicitado_at DATETIME,
  aprobado_at DATETIME,
  usuario_aprobador VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS auditoria_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(200),
  accion TEXT,
  ip VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
