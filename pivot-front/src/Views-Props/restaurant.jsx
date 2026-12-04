import { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { Link } from 'react-router-dom';
import 'swiper/css';
import 'swiper/css/navigation';
import './hotel.css';
import { apiUrl } from '../api';

function Restaurantes() {
    const [restaurantes, setRestaurantes] = useState([]);
    const [cargando, setCargando] = useState(true);
    
    // Estados para Favoritos
    const [usuario, setUsuario] = useState(null);
    const [misFavoritos, setMisFavoritos] = useState([]);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        let userLocal = null;
        if (usuarioGuardado) {
            userLocal = JSON.parse(usuarioGuardado);
            setUsuario(userLocal);
        }

        fetch(apiUrl('businesses/restaurants'))
            .then((respuesta) => respuesta.json())
            .then((datos) => {
                setRestaurantes(datos);
                setCargando(false);
            })
            .catch((error) => {
                console.error("Error al traer restaurantes:", error);
                setCargando(false);
            });

        if (userLocal) {
            fetch(apiUrl(`users/${encodeURIComponent(userLocal.id_usuario)}/favorites/ids`))
                .then((respuesta) => respuesta.json())
                .then((datos) => {
                    setMisFavoritos(datos);
                })
                .catch((error) => console.error("Error al traer favoritos:", error));
        }
    }, []);

    const toggleFavorito = (id_negocio) => {
        if (!usuario) {
            alert("¡Bro! Necesitas iniciar sesión para guardar en favoritos.");
            return;
        }

        const eraFavorito = misFavoritos.includes(id_negocio);
        if (eraFavorito) {
            setMisFavoritos(misFavoritos.filter(id => id !== id_negocio));
        } else {
            setMisFavoritos([...misFavoritos, id_negocio]);
        }

        fetch(apiUrl(`users/${encodeURIComponent(usuario.id_usuario)}/favorites/${encodeURIComponent(id_negocio)}`), {
            method: misFavoritos.includes(id_negocio) ? 'DELETE' : 'PUT'
        })
        .then(res => res.json())
        .then(data => {
            if (!data.success) {
                throw new Error(data.error || 'No se pudo actualizar el favorito.');
            }
        })
        .catch(err => {
            console.error("Error al guardar favorito:", err);
            setMisFavoritos(favoritos => eraFavorito
                ? [...new Set([...favoritos, id_negocio])]
                : favoritos.filter(id => id !== id_negocio));
        });
    };

    if (cargando) return <h2 style={{ textAlign: 'center', padding: '50px' }}>Cargando restaurantes... 🌮</h2>;

    return (
        <section className="branches-section">
            <h2 className="section-title">Restaurantes</h2>
            <div className="swiper-container-wrapper">
                <Swiper
                    modules={[Navigation]}
                    navigation={true}
                    spaceBetween={20}
                    slidesPerView={1}
                    breakpoints={{
                        640: { slidesPerView: 2 },
                        768: { slidesPerView: 3 },
                        1024: { slidesPerView: 4 },
                    }}
                    className="hoteles-swiper"
                >
                    {restaurantes.map((restaurante) => (
                        <SwiperSlide key={restaurante.id}>
                            <article className="branch-card">
                                <div className="branch-imagen">
                                    <img src={restaurante.imagen} alt={restaurante.nombre} />
                                    <span className="branch-category-badge">
                                        Restaurante
                                    </span>

                                    <button 
                                        className="btn-favorito"
                                        onClick={() => toggleFavorito(restaurante.id)}
                                    >
                                        {misFavoritos.includes(restaurante.id) ? '❤️' : '🤍'}
                                    </button>
                                </div>
                                <div className="branch-info">
                                    <h3 className="branch-nombre">{restaurante.nombre}</h3>
                                    <Link to={`/restaurante/${restaurante.id}`} className="map-btn">
                                        Más
                                    </Link>
                                </div>
                            </article>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </section>
    );
}

export default Restaurantes;