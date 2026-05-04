const express = require("express");
const cors = require("cors");
const { pool } = require("./db");

const app = express();



app.use(cors());
app.use(express.json());

pool.query("SELECT NOW()")
    .then(res => console.log(res.rows))
    .catch(err => console.log(err));


app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query(
            "SELECT * FROM usuarios WHERE email = $1 AND password = $2",
            [email, password]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Credenciales incorrectas" });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en servidor" });
    }
});

app.post("/api/register", async (req, res) => {
    const { nombre, email, password } = req.body;

    try {
        const existe = await pool.query(
            "SELECT * FROM usuarios WHERE email = $1",
            [email]
        );

        if (existe.rows.length > 0) {
            return res.status(400).json({ error: "Usuario ya existe" });
        }

        const nuevo = await pool.query(
            "INSERT INTO usuarios (nombre, email, password) VALUES ($1, $2, $3) RETURNING *",
            [nombre, email, password]
        );

        res.json(nuevo.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en servidor" });
    }
});

app.get("/api/users", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM usuarios");
        res.json(result.rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener usuarios" });
    }
});



app.get("/api/projects", async (req, res) => {
    const { usuario_id } = req.query;

    try {
        const result = await pool.query(
            `SELECT p.*
             FROM proyectos p
             JOIN proyecto_usuarios pu ON p.id = pu.proyecto_id
             WHERE pu.usuario_id = $1`,
            [usuario_id]
        );

        res.json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener proyectos" });
    }
});
app.get("/api/projects/:id/users", async (req, res) => {
    const proyectoId = parseInt(req.params.id);

    try {
        const result = await pool.query(
            `SELECT u.*
             FROM usuarios u
             JOIN proyecto_usuarios pu ON u.id = pu.usuario_id
             WHERE pu.proyecto_id = $1`,
            [proyectoId]
        );

        res.json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener usuarios" });
    }
});

app.post("/api/projects", async (req, res) => {
    const { nombre, descripcion, usuarios_ids } = req.body;

    try {
        if (!nombre || !descripcion || !usuarios_ids || usuarios_ids.length === 0) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        // 1. crear proyecto
        const proyecto = await pool.query(
            "INSERT INTO proyectos (nombre, descripcion) VALUES ($1, $2) RETURNING *",
            [nombre, descripcion]
        );

        const proyectoId = proyecto.rows[0].id;

        // 2. asignar usuarios
        for (let uid of usuarios_ids) {
            await pool.query(
                "INSERT INTO proyecto_usuarios (proyecto_id, usuario_id) VALUES ($1, $2)",
                [proyectoId, uid]
            );
        }

        res.json(proyecto.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al crear proyecto" });
    }
});


app.delete("/api/projects/:id", async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        await pool.query("DELETE FROM proyectos WHERE id = $1", [id]);

        res.json({ mensaje: "Proyecto eliminado" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al eliminar proyecto" });
    }
});


app.get("/api/tickets", async (req, res) => {
    const { proyecto_id, usuario_id } = req.query;

    try {
        let query = "SELECT * FROM tickets WHERE 1=1";
        let values = [];

        if (proyecto_id) {
            values.push(proyecto_id);
            query += ` AND proyecto_id = $${values.length}`;
        }

        if (usuario_id) {
            values.push(usuario_id);
            query += ` AND usuario_id = $${values.length}`;
        }

        const result = await pool.query(query, values);

        res.json(result.rows);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener tickets" });
    }
});

app.post("/api/tickets", async (req, res) => {
    const { titulo, descripcion, estado, proyecto_id, usuario_id } = req.body;

    try {
        // VALIDACIONES
        if (!titulo || !titulo.trim() || !estado || !proyecto_id || !usuario_id) {
            return res.status(400).json({ error: "Faltan datos obligatorios" });
        }

        const estadosValidos = ["pendiente", "en progreso", "hecho"];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ error: "Estado inválido" });
        }

        const pertenece = await pool.query(
            `SELECT * FROM proyecto_usuarios 
     WHERE proyecto_id = $1 AND usuario_id = $2`,
            [proyecto_id, usuario_id]
        );

        if (pertenece.rows.length === 0) {
            return res.status(400).json({ error: "Usuario no pertenece al proyecto" });
        }

        // INSERT
        const result = await pool.query(
            `INSERT INTO tickets (titulo, descripcion, estado, proyecto_id, usuario_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [titulo, descripcion || "", estado, proyecto_id, usuario_id]
        );

        res.json(result.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al crear ticket" });
    }
});
app.put("/api/tickets/edit/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const { titulo, descripcion, usuario_id } = req.body;

    try {
        const ticketRes = await pool.query(
            "SELECT * FROM tickets WHERE id = $1",
            [id]
        );

        const ticket = ticketRes.rows[0];

        if (!ticket) {
            return res.status(404).json({ error: "Ticket no encontrado" });
        }

        // validar usuario pertenece al proyecto
        if (usuario_id) {
            const pertenece = await pool.query(
                `SELECT * FROM proyecto_usuarios 
                 WHERE proyecto_id = $1 AND usuario_id = $2`,
                [ticket.proyecto_id, usuario_id]
            );

            if (pertenece.rows.length === 0) {
                return res.status(400).json({ error: "Usuario no pertenece al proyecto" });
            }
        }

        const result = await pool.query(
            `UPDATE tickets
             SET titulo = $1,
                 descripcion = $2,
                 usuario_id = $3
             WHERE id = $4
             RETURNING *`,
            [titulo, descripcion, usuario_id, id]
        );

        res.json(result.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al editar ticket" });
    }
});

app.get("/api/tickets/:id", async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const result = await pool.query(
            "SELECT * FROM tickets WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Ticket no encontrado" });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener ticket" });
    }
});

app.put("/api/tickets/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const { estado } = req.body;

    try {
        const ticketRes = await pool.query(
            "SELECT * FROM tickets WHERE id = $1",
            [id]
        );

        if (ticketRes.rows.length === 0) {
            return res.status(404).json({ error: "Ticket no encontrado" });
        }

        const ticket = ticketRes.rows[0];

        const transiciones = {
            "pendiente": ["en progreso"],
            "en progreso": ["hecho", "pendiente"],
            "hecho": ["en progreso"]
        };

        if (!transiciones[ticket.estado].includes(estado)) {
            return res.status(400).json({ error: "Movimiento no permitido" });
        }
        if (estado === "en progreso" && !ticket.usuario_id) {
            return res.status(400).json({ error: "Debe asignar responsable" });
        }

        const updated = await pool.query(
            "UPDATE tickets SET estado = $1 WHERE id = $2 RETURNING *",
            [estado, id]
        );

        res.json(updated.rows[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al actualizar estado" });
    }
});

app.listen(3000, () => {
    console.log("Backend corriendo en http://localhost:3000");
});

