import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/global.css";


const Login = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = () => {
        axios.post("http://localhost:3000/api/login", {
            email,
            password
        })
            .then(res => {
                console.log("Login exitoso", res.data);
                localStorage.setItem("user", JSON.stringify(res.data));
                navigate("/projects");
            })
            .catch(err => {
                console.log("Error login", err);
            });
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Iniciar sesión</h2>

                <input
                    placeholder="Correo electrónico"
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    placeholder="Contraseña"
                    type="password"
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button onClick={handleLogin}>
                    Ingresar
                </button>

                <p onClick={() => navigate("/register")}>
                    ¿No tienes cuenta? Regístrate
                </p>
            </div>
        </div>
    );
};

export default Login;
