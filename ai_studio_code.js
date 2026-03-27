const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data/biblioteca.db');

db.serialize(() => {
    // Tabla Libros
    db.run(`CREATE TABLE IF NOT EXISTS libros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT,
        autor TEXT,
        categoria TEXT,
        anio TEXT,
        disponible INTEGER DEFAULT 1
    )`);

    // Tabla Usuarios
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT,
        email TEXT,
        telefono TEXT
    )`);

    // Tabla Préstamos
    db.run(`CREATE TABLE IF NOT EXISTS prestamos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        libro_id INTEGER,
        usuario_id INTEGER,
        fecha_prestamo DATE,
        FOREIGN KEY(libro_id) REFERENCES libros(id),
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
    )`);
});

module.exports = db;