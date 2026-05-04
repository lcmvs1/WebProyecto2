import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/projects.css";

const Projects = () => {

    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const user = JSON.parse(localStorage.getItem("user"));
    const [usuarios, setUsuarios] = useState([]);
    const [seleccionados, setSeleccionados] = useState([]);

    const crearProyecto = () => {

        if (!nombre.trim() || !descripcion.trim()) {
            alert("Nombre y descripción son obligatorios");
            return;
        }

        if (seleccionados.length === 0) {
            alert("Debes seleccionar al menos un usuario");
            return;
        }

        axios.post("http://localhost:3000/api/projects", {
            nombre,
            descripcion,
            usuarios_ids: [...new Set([user.id, ...seleccionados])]
        })
            .then(() => {
                window.location.reload();
            })
            .catch(err => {
                const mensaje = err.response?.data?.error || "Error al crear proyecto";
                alert(mensaje);
            });
    };

    const eliminarProyecto = (id) => {
        axios.delete(`http://localhost:3000/api/projects/${id}`)
            .then(() => {
                window.location.reload();
            });
    };

    const logout = () => {
        localStorage.removeItem("user");
        navigate("/");
    };

    useEffect(() => {
        axios.get("http://localhost:3000/api/projects", {
            params: { usuario_id: user.id }
        })
            .then(res => {
                setProjects(res.data);
            });
    }, []);
    useEffect(() => {
        axios.get("http://localhost:3000/api/users")
            .then(res => setUsuarios(res.data));
    }, []);

    return (
        <div className="page">
            <div className="app">
                <h2>Mis Proyectos</h2>
                <button className="logout-btn" onClick={logout}>
                    Cerrar sesión
                </button>

                <h3>Crear Proyecto</h3>

                <input
                    placeholder="Nombre"
                    onChange={(e) => setNombre(e.target.value)}
                />

                <input
                    placeholder="Descripción"
                    onChange={(e) => setDescripcion(e.target.value)}
                />
                <div className="users-box">
                    <p>Seleccionar usuarios:</p>

                    {usuarios.map(u => (
                        <label key={u.id} className="user-item">
                            <input
                                type="checkbox"
                                value={u.id}
                                onChange={(e) => {
                                    const id = parseInt(e.target.value);

                                    if (e.target.checked) {
                                        setSeleccionados([...seleccionados, id]);
                                    } else {
                                        setSeleccionados(seleccionados.filter(uid => uid !== id));
                                    }
                                }}
                            />
                            {u.nombre}
                        </label>
                    ))}
                </div>

                <button onClick={crearProyecto}>
                    Crear
                </button>

                <div className="projects-grid">
                    {projects.map(p => (
                        <div key={p.id} className="project-card"
                            onClick={() => navigate(`/projects/${p.id}`)}>

                            <h3>{p.nombre}</h3>
                            <p>{p.descripcion}</p>

                            <button onClick={(e) => {
                                e.stopPropagation();
                                eliminarProyecto(p.id);
                            }}>
                                Eliminar
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Projects;