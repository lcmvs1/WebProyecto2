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
    { id: 1, nombre: "Proyecto 1", descripcion: "Demo" },
    { id: 2, nombre: "Proyecto 2", descripcion: "Test" }
];

app.get("/api/projects", (req, res) => {
    res.json(proyectos);
});

app.post("/api/projects", (req, res) => {
    const { nombre, descripcion } = req.body;

    const nuevo = {
        id: proyectos.length + 1,
        nombre,
        descripcion
    };

    proyectos.push(nuevo);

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
    const { titulo, estado, proyecto_id, usuario_id } = req.body;

    const nuevo = {
        id: tickets.length + 1,
        titulo,
        estado,
        proyecto_id,
        usuario_id
    };

    tickets.push(nuevo);

    res.json(nuevo);
});

app.put("/api/tickets/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { estado } = req.body;

    const ticket = tickets.find(t => t.id === id);

    if (ticket) {
        ticket.estado = estado;
        return res.json(ticket);
    }

    res.status(404).json({ error: "Ticket no encontrado" });
});

app.listen(3000, () => {
    console.log("Backend corriendo en http://localhost:3000");
});