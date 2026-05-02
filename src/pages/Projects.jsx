import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/projects.css";

const Projects = () => {

    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");

    const crearProyecto = () => {
        axios.post("http://localhost:3000/api/projects", {
            nombre,
            descripcion
        }).then(() => {
            window.location.reload();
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
        axios.get("http://localhost:3000/api/projects")
            .then(res => {
                setProjects(res.data);
            });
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