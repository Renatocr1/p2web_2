-- ============================================
-- Base de datos para el proyecto P2 Web
-- Ejecutar en phpMyAdmin de XAMPP
-- http://localhost/phpmyadmin
-- ============================================

CREATE DATABASE IF NOT EXISTS p2web
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE p2web;

-- ============================================
-- Tabla: usuarios (registro / login)
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('cliente', 'admin') NOT NULL DEFAULT 'cliente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- Tabla: reparaciones (datos del admin)
-- ============================================
CREATE TABLE IF NOT EXISTS reparaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    servicio VARCHAR(100) NOT NULL,
    dispositivo VARCHAR(100) NOT NULL,
    precio INT NOT NULL,
    estado ENUM('Listo', 'Pendiente', 'Cancelado') NOT NULL DEFAULT 'Pendiente',
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- Datos de prueba
-- ============================================

-- Usuario administrador (contraseña: admin123)
-- El hash se generará desde Node, aquí se inserta uno preliminar
INSERT INTO usuarios (nombre, email, password, rol) VALUES
('Administrador', 'admin@admin.com', '$2a$10$placeholder', 'admin');

-- Reparaciones de ejemplo (las que estaban en admin.html)
INSERT INTO reparaciones (servicio, dispositivo, precio, estado) VALUES
('Reparacion Pantalla', 'Celular', 50000, 'Listo'),
('Reparacion Pantalla', 'Celular', 50000, 'Pendiente'),
('Reparacion Pantalla', 'Celular', 50000, 'Cancelado');

-- ============================================
-- Tabla: productos (catálogo)
-- ============================================
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    precio INT NOT NULL,
    categoria VARCHAR(100),
    stock INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- Datos de ejemplo para probar /api/catalogo/stats
INSERT INTO productos (nombre, precio, categoria, stock) VALUES
('Mouse Logitech',       12990, 'Accesorios', 50),
('Teclado Mecanico',     45990, 'Accesorios', 20),
('Monitor 24 pulgadas', 159990, 'Monitores',  10),
('Notebook Lenovo',     699990, 'Computadores', 5),
('Audifonos Bluetooth',  29990, 'Audio',      30);
