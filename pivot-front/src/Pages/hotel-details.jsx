import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './hotel-details.css';
import { apiUrl } from '../api';

function HotelDetails() {
    const { id } = useParams();
    const [hotel, setHotel] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Referencias de Mapbox

    const mapContainer = useRef(null);
    const map = useRef(null);

    useEffect(() => {
        fetch(apiUrl(`businesses/${encodeURIComponent(id)}`))
            .then(respuesta => respuesta.json())
            .then(datos => {
                setHotel(datos.success ? datos.data : null);
                setCargando(false);
            })
            .catch(error => {
                console.error("Error al traer el hotel:", error);
                setCargando(false);
            });
    }, [id]);
    useEffect(() => {
        if (hotel && hotel.ubicacion_lat && hotel.ubicacion_lon && mapContainer.current) {

            mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

            if (!map.current) {
                map.current = new mapboxgl.Map({
                    container: mapContainer.current,
                    style: 'mapbox://styles/mapbox/streets-v12',
                    center: [parseFloat(hotel.ubicacion_lon), parseFloat(hotel.ubicacion_lat)],
                    zoom: 15 // Nivel de zoom dentro del mapa :(
                });

                //marcador rojito
                new mapboxgl.Marker({ color: '#d90429' })
                    .setLngLat([parseFloat(hotel.ubicacion_lon), parseFloat(hotel.ubicacion_lat)])
                    .addTo(map.current);
            }

            return () => {
                if (map.current) {
                    map.current.remove();
                    map.current = null;
                }
            };
        }
    }, [hotel]);

    if (cargando) return <h2 className="detalle-error">Cargando habitación... 🛏️</h2>;

    if (!hotel) {
        return (
            <div className="detalle-error">
                <h2>Ups, este hotel no existe bro.</h2>
                <Link to="/" className="btn-regresar">⬅ Regresar al inicio</Link>
            </div>
        );
    }

    const estrellasPintadas = "⭐".repeat(hotel.estrellas || 0);

    return (
        <div className="detalle-container">
            <Link to="/" className="btn-regresar">
                ⬅ Regresar a Hoteles
            </Link>

            <h1 className="detalle-titulo">{hotel.nombre} {estrellasPintadas}</h1>

            <div className="detalle-imagen-wrapper">
                <img
                    src={hotel.imagen}
                    alt={hotel.nombre}
                    className="detalle-imagen"
                />
            </div>

            <div className="detalle-info-box">
                <div className="detalle-descripcion-seccion">
                    <h3>Descripción</h3>
                    <p>{hotel.descripcion}</p>

                    {hotel.hora_check_in && (
                        <p style={{ marginTop: '15px' }}><strong>Check-in:</strong> {hotel.hora_check_in}</p>
                    )}
                </div>

                <div className="detalle-precio-seccion">
                    <h4>Precio por noche</h4>
                    <p className="precio-destacado">${hotel.precio_por_noche} MXN</p>
                </div>
            </div>

            {/*Mapa de MapBox*/}
            {hotel.ubicacion_lat && hotel.ubicacion_lon ? (
                <div style={{ marginTop: '30px' }}>
                    <h3 className="detalle-map-title">Ubicación</h3>
                    <div className="detalle-map-wrapper">
                        <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />
                    </div>
                </div>
            ) : (
                <div className="detalle-map-placeholder">
                    📍 Ubicacion no disponible.
                </div>
            )}
        </div>
    );
}

export default HotelDetails;