import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const Register = () => {

    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const register = () => {
        api.post("/register", {
            nombre,
            email,
            password
        })
        .then(() => {
            alert("Usuario creado");
            navigate("/");
        })
        .catch(() => alert("Error al registrar"));
    };

    return (
        <div className="auth">
            <h2>Registro</h2>

            <input
                placeholder="Nombre"
                onChange={(e) => setNombre(e.target.value)}
            />

            <input
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                type="password"
                placeholder="Contraseña"
                onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={register}>Registrarse</button>

            <p onClick={() => navigate("/")}>
                ¿Ya tienes cuenta? Login
            </p>
        </div>
    );
};

export default Register;