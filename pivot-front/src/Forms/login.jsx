import { useState } from 'react';
import './forms.css';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../api';

function Login() {
    // 1. Estados para capturar los datos y mostrar mensajes
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);
    
    // Herramienta para redireccionar al inicio después de entrar
    const navigate = useNavigate();

    // 2. Función que se dispara al darle "Entrar"
    const manejarLogin = (e) => {
        e.preventDefault(); // Evita que la página recargue de golpe
        setCargando(true);
        setMensaje('');

        const credenciales = { correo, password };

        fetch(apiUrl('auth/login'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credenciales)
        })
        .then(respuesta => respuesta.json())
        .then(datos => {
            setCargando(false);
            if (datos.success) {
                // MAGIA: Guardamos los datos del usuario en la memoria del navegador
                localStorage.setItem('usuarioPivot', JSON.stringify(datos.usuario));
                
                alert(datos.mensaje);
                navigate('/'); // Lo mandamos a la página principal
                window.location.reload(); // Recargamos rápido para que el Header detecte la sesión
            } else {
                // Si la contraseña o el correo están mal, mostramos el error
                setMensaje(datos.error);
            }
        })
        .catch(error => {
            console.error("Error al conectar:", error);
            setMensaje("No pudimos conectar con la API. Revisa que el backend esté ejecutándose.");
            setCargando(false);
        });
    };

    return (
        <div className="auth-container">
            
            <Link to="/" className="back-button">
                ⬅ Regresar
            </Link>
            
            <div className="auth-card">
                <h2 className="auth-title">Iniciar Sesión</h2>
                
                {/* Espacio para mostrar errores en caso de que la contraseña esté mal */}
                {mensaje && (
                    <div style={{ backgroundColor: '#ffeaea', color: '#d90429', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center', fontWeight: 'bold' }}>
                        {mensaje}
                    </div>
                )}
                
                <form className="auth-form" onSubmit={manejarLogin}>
                    <div className="form-group">
                        <label htmlFor="email">Correo Electrónico:</label>
                        <input 
                            className="form-input" 
                            type="email" 
                            id="email" 
                            name="email" 
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">Contraseña:</label>
                        <input 
                            className="form-input" 
                            type="password" 
                            id="password" 
                            name="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                        />
                    </div>

                    <div className="form-checkbox-group">
                        <input type="checkbox" id="terms" name="terms" required />
                        <label htmlFor="terms">
                            He leído y acepto los <a href="/terminos">Términos y Condiciones</a> y el <a href="/privacidad">Aviso de Privacidad</a>.
                        </label>
                    </div>
                    
                    <button className="auth-button" type="submit" disabled={cargando}>
                        {cargando ? 'Cargando...' : 'Entrar'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;