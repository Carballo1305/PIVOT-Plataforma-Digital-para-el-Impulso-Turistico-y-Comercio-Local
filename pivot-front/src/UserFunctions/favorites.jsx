import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './favorites.css';
import { apiUrl } from '../api';

function Favorites() {
    const [misFavoritos, setMisFavoritos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [usuario, setUsuario] = useState(null);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        
        if (usuarioGuardado) {
            const userLocal = JSON.parse(usuarioGuardado);
            setUsuario(userLocal);
            
            fetch(apiUrl(`users/${encodeURIComponent(userLocal.id_usuario)}/favorites`))
                .then(respuesta => respuesta.json())
                .then(datos => {
                    if (datos.success) {
                        setMisFavoritos(datos.data);
                    }
                    setCargando(false);
                })
                .catch(error => {
                    console.error("Error al traer favoritos:", error);
                    setCargando(false);
                });
        } else {
            setCargando(false); 
        }
    }, []);

    const quitarFavorito = (id_negocio) => {
        const confirmacion = window.confirm("¿Seguro que quieres quitar este lugar de tus favoritos?");
        if(!confirmacion) return;

        fetch(apiUrl(`users/${encodeURIComponent(usuario.id_usuario)}/favorites/${encodeURIComponent(id_negocio)}`), {
            method: 'DELETE'
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                setMisFavoritos(misFavoritos.filter(item => item.id !== id_negocio));
            } else {
                alert("Error: " + data.error);
            }
        })
        .catch(error => {
            console.error("Error al quitar el favorito:", error);
            alert("No se pudo conectar con el servidor.");
        });
    };

    return (
        <div className="favorites-container">
            
            <div className="favorites-header">
                <Link to="/" className="btn-regresar-fav">
                    ⬅ Regresar
                </Link>
                <h2 className="favorites-title">
                    Mis Lugares Favoritos ❤️
                </h2>
            </div>

            {!usuario ? (
                <div className="favorites-message-box">
                    <h3>Inicia sesión para ver tus lugares guardados</h3>
                    <Link to="/login" className="btn-primary-fav">
                        Ir al Login
                    </Link>
                </div>
            ) : cargando ? (
                <h3 style={{ textAlign: 'center', color: '#555' }}>Cargando tus lugares mágicos... ⏳</h3>
            ) : misFavoritos.length === 0 ? (
                <div className="favorites-message-box">
                    <h3>Aún no tienes favoritos bro 💔</h3>
                    <p>Explora los hoteles y restaurantes para empezar a guardar.</p>
                </div>
            ) : (
                <div className="favorites-grid">
                    {misFavoritos.map((lugar) => (
                        <div key={lugar.id} className="fav-card">
                            
                            <div className="fav-image-wrapper">
                                <img src={lugar.imagen} alt={lugar.nombre} />
                                <span className="fav-badge">
                                    {lugar.categoria}
                                </span>
                            </div>

                            <div className="fav-info">
                                <h3>{lugar.nombre}</h3>
                                
                                <div className="fav-actions">
                                    <Link
                                        to={`/${lugar.categoria === 'Hotel' ? 'hotel' : lugar.categoria === 'Restaurante' ? 'restaurante' : 'sitio'}/${lugar.id}`}
                                        className="btn-details"
                                    >
                                        Ver Detalles
                                    </Link>
                                    <button 
                                        onClick={() => quitarFavorito(lugar.id)}
                                        className="btn-delete"
                                        title="Quitar de favoritos"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                            
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Favorites;