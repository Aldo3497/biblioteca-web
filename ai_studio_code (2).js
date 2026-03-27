const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// --- API ESTADÍSTICAS ---
app.get('/api/stats', (req, res) => {
    const stats = {};
    db.get("SELECT COUNT(*) as total FROM libros", (err, row) => {
        stats.totalLibros = row.total;
        db.get("SELECT COUNT(*) as total FROM libros WHERE disponible = 1", (err, row) => {
            stats.librosDisponibles = row.total;
            db.get("SELECT COUNT(*) as total FROM prestamos", (err, row) => {
                stats.prestamosActivos = row.total;
                db.get("SELECT COUNT(*) as total FROM usuarios", (err, row) => {
                    stats.usuariosRegistrados = row.total;
                    res.json(stats);
                });
            });
        });
    });
});

// --- API LIBROS ---
app.get('/api/libros', (req, res) => {
    db.all("SELECT * FROM libros", [], (err, rows) => res.json(rows));
});

app.post('/api/libros', (req, res) => {
    const { titulo, autor, categoria, anio } = req.body;
    db.run("INSERT INTO libros (titulo, autor, categoria, anio) VALUES (?, ?, ?, ?)", 
    [titulo, autor, categoria, anio], (err) => res.json({ success: true }));
});

app.delete('/api/libros/:id', (req, res) => {
    db.run("DELETE FROM libros WHERE id = ?", req.params.id, (err) => res.json({ success: true }));
});

// --- API USUARIOS ---
app.get('/api/usuarios', (req, res) => {
    db.all("SELECT * FROM usuarios", [], (err, rows) => res.json(rows));
});

app.post('/api/usuarios', (req, res) => {
    const { nombre, email, telefono } = req.body;
    db.run("INSERT INTO usuarios (nombre, email, telefono) VALUES (?, ?, ?)", 
    [nombre, email, telefono], (err) => res.json({ success: true }));
});

// --- API PRÉSTAMOS ---
app.post('/api/prestamos', (req, res) => {
    const { libro_id, usuario_id } = req.body;
    const fecha = new Date().toISOString().split('T')[0];
    db.run("INSERT INTO prestamos (libro_id, usuario_id, fecha_prestamo) VALUES (?, ?, ?)", 
    [libro_id, usuario_id, fecha], () => {
        db.run("UPDATE libros SET disponible = 0 WHERE id = ?", [libro_id], () => {
            res.json({ success: true });
        });
    });
});

app.get('/api/prestamos', (req, res) => {
    const query = `
        SELECT prestamos.id, libros.titulo as libro, usuarios.nombre as usuario, prestamos.fecha_prestamo, prestamos.libro_id
        FROM prestamos 
        JOIN libros ON prestamos.libro_id = libros.id 
        JOIN usuarios ON prestamos.usuario_id = usuarios.id`;
    db.all(query, [], (err, rows) => res.json(rows));
});

app.delete('/api/prestamos/:id/:libro_id', (req, res) => {
    db.run("DELETE FROM prestamos WHERE id = ?", [req.params.id], () => {
        db.run("UPDATE libros SET disponible = 1 WHERE id = ?", [req.params.libro_id], () => {
            res.json({ success: true });
        });
    });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));