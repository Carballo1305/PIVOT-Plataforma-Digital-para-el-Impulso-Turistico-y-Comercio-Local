import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './menuUser.css';
import { apiUrl } from '../api';

function MenuUser() {
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [fotoPerfil, setFotoPerfil] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [mostrarCorreo, setMostrarCorreo] = useState(false);
    
    const [usuarioOriginal, setUsuarioOriginal] = useState(null);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            const user = JSON.parse(usuarioGuardado);
            setUsuarioOriginal(user);
            
            setNombre(user.nombre_completo);
            setCorreo(user.correo);
            setFotoPerfil(user.foto_perfil === 'default.jpg' ? '' : user.foto_perfil);
        }
    }, []);

    const manejarActualizacion = (e) => {
        e.preventDefault();
        
        if (password && password !== confirmPassword) {
            alert("Bro, las contraseñas no coinciden. Chécalo bien.");
            return;
        }

        const datosActualizados = {
            nombre: nombre,
            correo: correo,
            fotoPerfil: fotoPerfil,
            password: password 
        };

        fetch(apiUrl(`users/${usuarioOriginal.id_usuario}`), {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizados)
        })
        .then(respuesta => respuesta.json())
        .then(datos => {
            if (datos.success) {
                localStorage.setItem('usuarioPivot', JSON.stringify(datos.usuario));
                setUsuarioOriginal(datos.usuario);
                setPassword('');
                setConfirmPassword('');
                alert(datos.mensaje);
                window.location.reload(); 
            } else {
                alert("Error: " + datos.error);
            }
        })
        .catch(error => {
            console.error("Error al conectar:", error);
            alert("No pudimos conectar con el servidor.");
        });
    };

    if (!usuarioOriginal) {
        return (
            <div className="profile-container" style={{ textAlign: 'center', marginTop: '150px' }}>
                <h2>Debes iniciar sesión para ver tu perfil</h2>
                <Link to="/login" className="btn-save" style={{ display: 'inline-block', width: 'auto', textDecoration: 'none' }}>Ir al Login</Link>
            </div>
        );
    }

    const imagenMostrada = fotoPerfil || (usuarioOriginal.foto_perfil !== 'default.jpg' ? usuarioOriginal.foto_perfil : 'https://cdn-icons-png.flaticon.com/512/149/149071.png');

    const censurarCorreo = (email) => {
        if (!email) return '';
        const [username, domain] = email.split('@');
        if (username.length <= 2) return `*@${domain}`;
        return `${username.charAt(0)}***@${domain}`;
    };

    return (
        <div className="profile-container">
            <div className="profile-header">
                <Link to="/" className="btn-regresar-fav">
                    ⬅ Regresar
                </Link>
                <h1 className="profile-title">Mi Perfil</h1>
            </div>

            <div className="profile-content">
                
                <div className="profile-card profile-info-section">
                    <img 
                        src={imagenMostrada} 
                        alt="Foto de perfil" 
                        className="profile-pic-large"
                    />
                    <span className="profile-role-badge">{usuarioOriginal.rol}</span>

                    <div className="user-data-display">
                        <div className="data-item">
                            <span className="data-label">Nombre actual</span>
                            <span className="data-value">{usuarioOriginal.nombre_completo}</span>
                        </div>
                        
                        <div className="data-item">
                            <span className="data-label">Correo registrado</span>
                            <div className="data-value-container">
                                <span className="data-value">
                                    {mostrarCorreo ? usuarioOriginal.correo : censurarCorreo(usuarioOriginal.correo)}
                                </span>
                                <button 
                                    className="btn-toggle-visibility" 
                                    onClick={() => setMostrarCorreo(!mostrarCorreo)}
                                    title={mostrarCorreo ? "Ocultar correo" : "Mostrar correo"}
                                >
                                    {mostrarCorreo ? '✨' : '🐸'}
                                </button>
                            </div>
                        </div>

                        
                    </div>
                </div>

                <div className="profile-card profile-form">
                    <h3>Actualizar Información</h3>
                    
                    <form onSubmit={manejarActualizacion}>
                        <div className="form-grid">
                            
                            <div className="form-group full-width">
                                <label>URL de Imagen de Perfil</label>
                                <input 
                                    type="text" 
                                    className="form-input" 
                                    placeholder="Pega el link de una imagen (ej: Pinterest, Imgur)" 
                                    value={fotoPerfil}
                                    onChange={(e) => setFotoPerfil(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label>Nombre Completo</label>
                                <input 
                                    type="text" 
                                    className="form-input" 
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Correo Electrónico</label>
                                <input 
                                    type="email" 
                                    className="form-input" 
                                    value={correo}
                                    onChange={(e) => setCorreo(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Nueva Contraseña (Opcional)</label>
                                <input 
                                    type="password" 
                                    className="form-input" 
                                    placeholder="Déjalo en blanco si no cambias nada" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label>Confirmar Contraseña</label>
                                <input 
                                    type="password" 
                                    className="form-input" 
                                    placeholder="Repite la nueva contraseña" 
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>

                        </div>
                        
                        <button type="submit" className="btn-save">Guardar Cambios</button>
                    </form>
                </div>

            </div>
        </div>
    );
}

export default MenuUser;