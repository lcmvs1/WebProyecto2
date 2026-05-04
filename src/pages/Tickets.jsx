import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/tickets.css";
import { useParams, useNavigate } from "react-router-dom";

const Tickets = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    const [tickets, setTickets] = useState([]);
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [usuarios, setUsuarios] = useState([]);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState("");
    const [ticketSeleccionado, setTicketSeleccionado] = useState(null);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [modoModal, setModoModal] = useState("ver");

    const pendientes = tickets.filter(t => t.estado === "pendiente");
    const progreso = tickets.filter(t => t.estado === "en progreso");
    const hecho = tickets.filter(t => t.estado === "hecho");


    const editarTicket = (t) => {
        const nuevoTitulo = prompt("Nuevo título", t.titulo);
        const nuevaDesc = prompt("Nueva descripción", t.descripcion || "");

        axios.put(`http://localhost:3000/api/tickets/edit/${t.id}`, {
            titulo: nuevoTitulo,
            descripcion: nuevaDesc
        }).then(res => {
            setTickets(tickets.map(x =>
                x.id === t.id ? res.data : x
            ));
        });
    };


    const cargarTickets = () => {
        if (!user) {
            navigate("/");
            return null;
        }

        axios.get("http://localhost:3000/api/tickets", {
            params: {
                proyecto_id: id
            }
        })
            .then(res => setTickets(res.data));
    };

    useEffect(() => {
        cargarTickets();
    }, [id]);
    useEffect(() => {
        axios.get(`http://localhost:3000/api/projects/${id}/users`)
            .then(res => setUsuarios(res.data));
    }, []);


    const crearTicket = () => {
        if (!titulo.trim() || !descripcion.trim() || !usuarioSeleccionado) {
            alert("Completa todos los campos");
            return;
        }

        axios.post("http://localhost:3000/api/tickets", {
            titulo,
            descripcion,
            estado: "pendiente",
            proyecto_id: parseInt(id),
            usuario_id: parseInt(usuarioSeleccionado)
        })
            .then(res => {
                setTickets([...tickets, res.data]);
                setTitulo("");
                setDescripcion("");
            })
            .catch(err => {
                const mensaje = err.response?.data?.error || "Error al crear ticket";
                alert(mensaje);
            });

    };
    const guardarEdicion = () => {
        axios.put(`http://localhost:3000/api/tickets/edit/${ticketSeleccionado.id}`, {
            titulo: ticketSeleccionado.titulo,
            descripcion: ticketSeleccionado.descripcion,
            usuario_id: ticketSeleccionado.usuario_id
        })
            .then(res => {
                setTickets(tickets.map(t =>
                    t.id === ticketSeleccionado.id ? res.data : t
                ));

                setMostrarModal(false);
            })
            .catch(err => {
                const mensaje = err.response?.data?.error || "Error al editar ticket";
                alert(mensaje);
            });
    };

    const cambiarEstado = (ticketId, nuevoEstado) => {
        axios.put(`http://localhost:3000/api/tickets/${ticketId}`, {
            estado: nuevoEstado
        })
            .then(res => {
                setTickets(tickets.map(t =>
                    t.id === ticketId ? res.data : t
                ));
            })
            .catch(err => {
                const mensaje = err.response?.data?.error || "Error al cambiar estado";
                alert(mensaje);
            });
    };


    return (
        <div className="page">
            <div className="app">

                <div className="header">
                    <button onClick={() => navigate("/projects")} className="back-btn">
                        ← Proyectos
                    </button>
                    <h2>Tablero</h2>
                </div>

                <div className="create-box">
                    <input
                        value={titulo}
                        placeholder="Nuevo ticket..."

                        onChange={(e) => setTitulo(e.target.value)}
                    />
                    <input
                        value={descripcion}
                        placeholder="Descripción..."
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                    <select onChange={(e) => setUsuarioSeleccionado(e.target.value)}>
                        <option value="">Seleccionar responsable</option>

                        {usuarios.map(u => (
                            <option key={u.id} value={u.id}>
                                {u.nombre}
                            </option>
                        ))}
                    </select>

                    <button onClick={crearTicket}>
                        + Crear
                    </button>
                </div>

                <div className="board">

                    {/* PENDIENTE */}
                    <div className="column pending">
                        <h3>Pendiente</h3>

                        {pendientes.map(t => (
                            <div className="card" key={t.id}>
                                {t.titulo}
                                <p>{t.descripcion}</p>
                                <p>
                                    Responsable: {
                                        usuarios.find(u => u.id === t.usuario_id)?.nombre
                                    }
                                </p>


                                <small>
                                    {new Date(t.fecha_creacion).toLocaleString()}
                                </small>
                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("ver");
                                    setMostrarModal(true);
                                }}>
                                    Ver
                                </button>

                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("editar");
                                    setMostrarModal(true);
                                }}>
                                    Editar
                                </button>


                                <button onClick={() => cambiarEstado(t.id, "en progreso")}>
                                    → Progreso
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* PROGRESO */}
                    <div className="column progress">
                        <h3>En Progreso</h3>

                        {progreso.map(t => (
                            <div className="card" key={t.id}>
                                {t.titulo}
                                <p>{t.descripcion}</p>
                                <p>
                                    Responsable: {
                                        usuarios.find(u => u.id === t.usuario_id)?.nombre
                                    }
                                </p>

                                <small>
                                    {new Date(t.fecha_creacion).toLocaleString()}
                                </small>
                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("ver");
                                    setMostrarModal(true);
                                }}>
                                    Ver
                                </button>

                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("editar");
                                    setMostrarModal(true);
                                }}>
                                    Editar
                                </button>
                                <button onClick={() => cambiarEstado(t.id, "pendiente")}>
                                    ← Pendiente
                                </button>
                                <button onClick={() => cambiarEstado(t.id, "hecho")}>
                                    → Hecho
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* HECHO */}
                    <div className="column done">
                        <h3>Hecho</h3>

                        {hecho.map(t => (
                            <div className="card done-card" key={t.id}>
                                {t.titulo}
                                <p>{t.descripcion}</p>
                                <p>
                                    Responsable: {
                                        usuarios.find(u => u.id === t.usuario_id)?.nombre
                                    }
                                </p>

                                <small>
                                    {new Date(t.fecha_creacion).toLocaleString()}
                                </small>

                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("ver");
                                    setMostrarModal(true);
                                }}>
                                    Ver
                                </button>


                                <button onClick={() => {
                                    setTicketSeleccionado(t);
                                    setModoModal("editar");
                                    setMostrarModal(true);
                                }}>
                                    Editar
                                </button>
                                <button onClick={() => cambiarEstado(t.id, "en progreso")}>
                                    ← Progreso
                                </button>
                            </div>
                        ))}
                    </div>

                </div>

                {mostrarModal && ticketSeleccionado && (
                    <div className="modal-overlay">
                        <div className="modal">

                            <h3>
                                {modoModal === "editar" ? "Editar Ticket" : "Detalle Ticket"}
                            </h3>

                            {/* TITULO */}
                            {modoModal === "editar" ? (
                                <input
                                    value={ticketSeleccionado.titulo}
                                    onChange={(e) =>
                                        setTicketSeleccionado({
                                            ...ticketSeleccionado,
                                            titulo: e.target.value
                                        })
                                    }
                                />
                            ) : (
                                <p><b>Título:</b> {ticketSeleccionado.titulo}</p>
                            )}

                            {/* DESCRIPCIÓN */}
                            {modoModal === "editar" ? (
                                <textarea
                                    value={ticketSeleccionado.descripcion}
                                    onChange={(e) =>
                                        setTicketSeleccionado({
                                            ...ticketSeleccionado,
                                            descripcion: e.target.value
                                        })
                                    }
                                />
                            ) : (
                                <p><b>Descripción:</b> {ticketSeleccionado.descripcion}</p>
                            )}

                            {/* RESPONSABLE */}
                            {modoModal === "editar" ? (
                                <select
                                    value={ticketSeleccionado.usuario_id || ""}
                                    onChange={(e) =>
                                        setTicketSeleccionado({
                                            ...ticketSeleccionado,
                                            usuario_id: parseInt(e.target.value)
                                        })
                                    }
                                >
                                    <option value="">Seleccionar usuario</option>

                                    {usuarios.map(u => (
                                        <option key={u.id} value={u.id}>
                                            {u.nombre}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <p>
                                    <b>Responsable:</b>{" "}
                                    {usuarios.find(u => u.id === ticketSeleccionado.usuario_id)?.nombre}
                                </p>
                            )}

                            <p><b>Estado:</b> {ticketSeleccionado.estado}</p>

                            <p>
                                <b>Creado:</b>{" "}
                                {new Date(ticketSeleccionado.fecha_creacion).toLocaleString()}
                            </p>

                            <div className="modal-buttons">
                                <button onClick={() => setMostrarModal(false)}>
                                    Cerrar
                                </button>

                                {modoModal === "editar" && (
                                    <button onClick={guardarEdicion}>
                                        Guardar
                                    </button>
                                )}
                            </div>

                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};



export default Tickets;