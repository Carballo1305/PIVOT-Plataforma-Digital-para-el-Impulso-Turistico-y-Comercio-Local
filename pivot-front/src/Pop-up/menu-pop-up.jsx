import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './menu-pop-up.css';

function MenuPop() {
    const [isExpanded, setIsExpanded] = useState(false);
    const [usuario, setUsuario] = useState(null);
    const navigate = useNavigate();

    // Verificacion si el user inicio sesion
    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            setUsuario(JSON.parse(usuarioGuardado));
        }
    }, []);

    // Función para cerrar sesión
    const manejarCerrarSesion = () => {
        localStorage.removeItem('usuarioPivot');
        setUsuario(null);
        setIsExpanded(false);
        navigate('/');
        window.location.reload(); 
    };

    return (
        <div className="menu-container">
            <button className="menu-btn" onClick={() => setIsExpanded(true)}>
                ☰
            </button>

            {isExpanded && (
                <div className="modal-overlay" onClick={() => setIsExpanded(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        
                        <button className="close-btn" onClick={() => setIsExpanded(false)}>
                            ✖
                        </button>

                        <h2 className="menu-title">Opciones</h2>

                        <ul className="menu-options">
                            {/* Condicionnnn: Si hay usuario, mostramos el menú privado */}
                            {usuario ? (
                                <>
                                    <li>
                                        <Link to="/MenuUser" onClick={() => setIsExpanded(false)}>
                                            Mi Perfil
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/favorites" onClick={() => setIsExpanded(false)}>
                                            Mis Favoritos
                                        </Link>
                                    </li>

                                    <li>
                                        <Link to="/suscription" onClick={() => setIsExpanded(false)}>
                                            Cambiar a Premium
                                        </Link>
                                    </li>

                                    <li>
                                        <Link to="/configuration" onClick={() => setIsExpanded(false)}>
                                            Ajustes
                                        </Link>
                                    </li>

                                    {(usuario.rol === 'proveedor' || usuario.rol === 'admin') && (
                                        <li>
                                            <Link to="/addBusiness" onClick={() => setIsExpanded(false)}>
                                                Añadir Negocio
                                            </Link>
                                        </li>
                                    )}

                                    {usuario.rol === 'proveedor' && (
                                        <li>
                                            <Link to="/misNegocios" onClick={() => setIsExpanded(false)}>
                                                Mis Negocios
                                            </Link>
                                        </li>
                                    )}

                                    {usuario.rol === 'admin' && (
                                        <>
                                            <li>
                                                <Link 
                                                    to="/admindashboard" 
                                                    onClick={() => setIsExpanded(false)}
                                                    className="menu-admin-link"
                                                >
                                                    👽👑 Panel de Pendientes
                                                </Link>
                                            </li>
                                            <li>
                                                <Link 
                                                    to="/misNegocios" 
                                                    onClick={() => setIsExpanded(false)}
                                                    className="menu-admin-link"
                                                >
                                                    👽👑 Gestión de Negocios
                                                </Link>
                                            </li>
                                        </>
                                    )}

                                    <li>
                                        <a 
                                            onClick={manejarCerrarSesion} 
                                            className="menu-logout-link"
                                        >
                                            Cerrar Sesión
                                        </a>
                                    </li>
                                </>
                            ) : (
                                /* CONDICIONAL: Si NO hay usuario, mostramos menú público */
                                <>
                                    <li>
                                        <Link to="/login" onClick={() => setIsExpanded(false)}>
                                            Iniciar Sesión
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/registro" onClick={() => setIsExpanded(false)}>
                                            Registrarse
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/configuration" onClick={() => setIsExpanded(false)}>
                                            Ajustes
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                        
                    </div>
                </div>
            )}
        </div>
    );
}

export default MenuPop;