// Manejo de Vistas
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('d-none'));
    document.getElementById(`sec-${sectionId}`).classList.remove('d-none');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    if(sectionId === 'panel') loadStats();
    if(sectionId === 'libros') loadBooks();
    if(sectionId === 'usuarios') loadUsers();
    if(sectionId === 'prestamos') loadLoansData();
}

// Login simulado
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('login-page').classList.add('d-none');
    document.getElementById('main-dashboard').classList.remove('d-none');
    loadStats();
});

// Cargar Estadísticas
async function loadStats() {
    const res = await fetch('/api/stats');
    const data = await res.json();
    const container = document.getElementById('stats-cards');
    const cards = [
        { label: 'Total Libros', value: data.totalLibros, icon: 'fa-book', color: 'primary' },
        { label: 'Disponibles', value: data.librosDisponibles, icon: 'fa-check', color: 'success' },
        { label: 'Usuarios', value: data.usuariosRegistrados, icon: 'fa-users', color: 'info' },
        { label: 'Préstamos Activos', value: data.prestamosActivos, icon: 'fa-exchange-alt', color: 'warning' }
    ];
    container.innerHTML = cards.map(c => `
        <div class="col-md-3">
            <div class="card card-stats bg-${c.color} text-white p-3 shadow">
                <div class="d-flex justify-content-between align-items-center">
                    <div><h3>${c.value}</h3><p class="mb-0">${c.label}</p></div>
                    <i class="fas ${c.icon} fa-2x opacity-50"></i>
                </div>
            </div>
        </div>
    `).join('');
}

// Gestión de Libros
async function loadBooks() {
    const res = await fetch('/api/libros');
    const libros = await res.json();
    const lista = document.getElementById('lista-libros');
    lista.innerHTML = libros.map(l => `
        <tr>
            <td>${l.titulo}</td>
            <td>${l.autor}</td>
            <td>${l.categoria}</td>
            <td>${l.anio}</td>
            <td><span class="badge bg-${l.disponible ? 'success' : 'danger'}">${l.disponible ? 'Disponible' : 'Prestado'}</span></td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteBook(${l.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

document.getElementById('form-libro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        titulo: document.getElementById('l-titulo').value,
        autor: document.getElementById('l-autor').value,
        categoria: document.getElementById('l-cat').value,
        anio: document.getElementById('l-anio').value
    };
    await fetch('/api/libros', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
    });
    bootstrap.Modal.getInstance(document.getElementById('modalLibro')).hide();
    loadBooks();
});

async function deleteBook(id) {
    if(confirm('¿Eliminar libro?')) {
        await fetch(`/api/libros/${id}`, { method: 'DELETE' });
        loadBooks();
    }
}

// Gestión de Préstamos
async function loadLoansData() {
    const [resL, resU, resP] = await Promise.all([
        fetch('/api/libros'), fetch('/api/usuarios'), fetch('/api/prestamos')
    ]);
    const libros = await resL.json();
    const usuarios = await resU.json();
    const prestamos = await resP.json();

    document.getElementById('p-libro').innerHTML = libros.filter(l => l.disponible).map(l => `<option value="${l.id}">${l.titulo}</option>`).join('');
    document.getElementById('p-usuario').innerHTML = usuarios.map(u => `<option value="${u.id}">${u.nombre}</option>`).join('');
    
    document.getElementById('lista-prestamos').innerHTML = prestamos.map(p => `
        <tr>
            <td>${p.libro}</td>
            <td>${p.usuario}</td>
            <td>${p.fecha_prestamo}</td>
            <td><button class="btn btn-sm btn-warning" onclick="returnBook(${p.id}, ${p.libro_id})">Devolver</button></td>
        </tr>
    `).join('');
}

document.getElementById('form-prestamo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        libro_id: document.getElementById('p-libro').value,
        usuario_id: document.getElementById('p-usuario').value
    };
    await fetch('/api/prestamos', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
    });
    loadLoansData();
});

async function returnBook(id, libroId) {
    await fetch(`/api/prestamos/${id}/${libroId}`, { method: 'DELETE' });
    loadLoansData();
}

// Gestión de Usuarios (Carga básica)
async function loadUsers() {
    const res = await fetch('/api/usuarios');
    const usuarios = await res.json();
    document.getElementById('lista-usuarios').innerHTML = usuarios.map(u => `
        <tr><td>${u.nombre}</td><td>${u.email}</td><td>${u.telefono}</td></tr>
    `).join('');
}

document.getElementById('form-usuario').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        nombre: document.getElementById('u-nombre').value,
        email: document.getElementById('u-email').value,
        telefono: document.getElementById('u-tel').value
    };
    await fetch('/api/usuarios', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(body)
    });
    document.getElementById('form-usuario').reset();
    loadUsers();
});