const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    const usuario = usuarios.find(
        u => u.email === email && u.password === password
    );

    if (!usuario) {
        return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    res.json(usuario);
});

let usuarios = [
    {
        id: 1,
        nombre: "Laura",
        email: "cardonalaura005@gmail.com",
        password: "1234"
    }
];

app.post("/api/register", (req, res) => {
    const { nombre, email, password } = req.body;

    const existe = usuarios.find(u => u.email === email);

    if (existe) {
        return res.status(400).json({ error: "Usuario ya existe" });
    }

    const nuevoUsuario = {
        id: usuarios.length + 1,
        nombre,
        email,
        password
    };

    usuarios.push(nuevoUsuario);

    res.json(nuevoUsuario);
});


let proyectos = [
    { id: 1, nombre: "Proyecto Prueba", descripcion: "Test" }
];

app.get("/api/projects", (req, res) => {
    const { usuario_id } = req.query;

    if (!usuario_id) {
        return res.json(proyectos);
    }

    const proyectosUsuario = proyectoUsuarios
        .filter(pu => pu.usuario_id === parseInt(usuario_id))
        .map(pu => proyectos.find(p => p.id === pu.proyecto_id));

    res.json(proyectosUsuario);
});

app.get("/api/projects/:id/users", (req, res) => {
    const proyectoId = parseInt(req.params.id);

    const usuariosDelProyecto = proyectoUsuarios
        .filter(pu => pu.proyecto_id === proyectoId)
        .map(pu => usuarios.find(u => u.id === pu.usuario_id));

    res.json(usuariosDelProyecto);
});

let proyectoUsuarios = [];

app.post("/api/projects", (req, res) => {
    const { nombre, descripcion, usuarios_ids } = req.body;

    const nuevo = {
        id: proyectos.length + 1,
        nombre,
        descripcion
    };

    proyectos.push(nuevo);

    usuarios_ids.forEach(uid => {
        proyectoUsuarios.push({
            proyecto_id: nuevo.id,
            usuario_id: uid
        });
    });

    res.json(nuevo);
});


app.delete("/api/projects/:id", (req, res) => {
    const id = parseInt(req.params.id);

    proyectos = proyectos.filter(p => p.id !== id);

    res.json({ mensaje: "Proyecto eliminado" });
});

let tickets = [
    { id: 1, titulo: "Error login", estado: "pendiente", proyecto_id: 1, usuario_id: 1 },
    { id: 2, titulo: "UI bug", estado: "en progreso", proyecto_id: 1, usuario_id: 1 }
];

app.get("/api/tickets", (req, res) => {
    const { proyecto_id, usuario_id } = req.query;

    let filtrados = tickets;

    if (proyecto_id) {
        filtrados = filtrados.filter(
            t => t.proyecto_id === parseInt(proyecto_id)
        );
    }

    if (usuario_id) {
        filtrados = filtrados.filter(
            t => t.usuario_id === parseInt(usuario_id)
        );
    }

    res.json(filtrados);
});

app.post("/api/tickets", (req, res) => {
    const { titulo, descripcion, estado, proyecto_id, usuario_id } = req.body;

    // validar campos
    if (!titulo || !titulo.trim() || !estado || !proyecto_id || !usuario_id) {
        return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    const estadosValidos = ["pendiente", "en progreso", "hecho"];
    if (!estadosValidos.includes(estado)) {
        return res.status(400).json({ error: "Estado inválido" });
    }

    const existeUsuario = usuarios.find(u => u.id === usuario_id);
    if (!existeUsuario) {
        return res.status(400).json({ error: "Usuario no existe" });
    }

    const pertenece = proyectoUsuarios.find(
        pu => pu.proyecto_id === proyecto_id && pu.usuario_id === usuario_id
    );

    if (!pertenece) {
        return res.status(400).json({ error: "Usuario no pertenece al proyecto" });
    }

    const nuevo = {
        id: tickets.length + 1,
        titulo,
        descripcion: descripcion || "",
        estado,
        proyecto_id,
        usuario_id,
        fecha_creacion: new Date().toISOString()
    };

    tickets.push(nuevo);
    res.json(nuevo);
});

app.put("/api/tickets/edit/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { titulo, descripcion, usuario_id } = req.body;

    const ticket = tickets.find(t => t.id === id);
    if (!ticket) {
        return res.status(404).json({ error: "Ticket no encontrado" });
    }

    if (titulo && titulo.trim()) ticket.titulo = titulo;
    if (descripcion !== undefined) ticket.descripcion = descripcion;
    if (usuario_id !== undefined) {
        const usuarioId = parseInt(usuario_id);
        const pertenece = proyectoUsuarios.find(
            pu => pu.proyecto_id === ticket.proyecto_id && pu.usuario_id === usuarioId
        );

        if (!pertenece) {
            return res.status(400).json({ error: "Usuario no pertenece al proyecto" });
        }

        ticket.usuario_id = usuarioId;
    }

    res.json(ticket);
});

app.get("/api/tickets/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const ticket = tickets.find(t => t.id === id);

    if (!ticket) {
        return res.status(404).json({ error: "Ticket no encontrado" });
    }

    res.json(ticket);
});

app.get("/api/users", (req, res) => {
    res.json(usuarios);
});

app.put("/api/tickets/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { estado } = req.body;

    const ticket = tickets.find(t => t.id === id);

    if (!ticket) {
        return res.status(404).json({ error: "Ticket no encontrado" });
    }

    const estadosValidos = ["pendiente", "en progreso", "hecho"];

    if (!estadosValidos.includes(estado)) {
        return res.status(400).json({ error: "Estado inválido" });
    }

    //  reglas de transición
    const transiciones = {
        "pendiente": ["en progreso"],
        "en progreso": ["hecho", "pendiente"],
        "hecho": ["en progreso"]
    };

    if (!transiciones[ticket.estado].includes(estado)) {
        return res.status(400).json({ error: "Movimiento no permitido" });
    }

    //  no iniciar sin responsable
    if (estado === "en progreso" && !ticket.usuario_id) {
        return res.status(400).json({ error: "Debe asignar responsable" });
    }

    ticket.estado = estado;

    res.json(ticket);
});

app.listen(3000, () => {
    console.log("Backend corriendo en http://localhost:3000");
});