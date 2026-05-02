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

    const pendientes = tickets.filter(t => t.estado === "pendiente");
    const progreso = tickets.filter(t => t.estado === "en progreso");
    const hecho = tickets.filter(t => t.estado === "hecho");


    const cargarTickets = () => {
        if (!user) {
            navigate("/");
            return null;
        }

        axios.get("http://localhost:3000/api/tickets", {
            params: {
                proyecto_id: id,
                usuario_id: user.id
            }
        })
            .then(res => setTickets(res.data));
    };

    useEffect(() => {
        cargarTickets();
    }, [id]);


    const crearTicket = () => {
        if (!titulo.trim()) return;

        axios.post("http://localhost:3000/api/tickets", {
            titulo,
            estado: "pendiente",
            proyecto_id: parseInt(id),
            usuario_id: user.id
        }).then(res => {
            setTickets([...tickets, res.data]);
            setTitulo("");
        });
    };

    const cambiarEstado = (ticketId, nuevoEstado) => {
        axios.put(`http://localhost:3000/api/tickets/${ticketId}`, {
            estado: nuevoEstado
        }).then(res => {
            setTickets(tickets.map(t =>
                t.id === ticketId ? res.data : t
            ));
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
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Tickets;