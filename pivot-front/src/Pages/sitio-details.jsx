import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './hotel-details.css';
import { apiUrl } from '../api';


//Todo surge a partir de Hotel-Details
function SitioDetails() {
    const { id } = useParams();
    const [sitio, setSitio] = useState(null);
    const [cargando, setCargando] = useState(true);

    const mapContainer = useRef(null);
    const map = useRef(null);

    useEffect(() => {
        fetch(apiUrl(`businesses/${encodeURIComponent(id)}`))
            .then(respuesta => respuesta.json())
            .then(datos => {
                setSitio(datos.success ? datos.data : null);
                setCargando(false);
            })
            .catch(error => {
                console.error("Error:", error);
                setCargando(false);
            });
    }, [id]);

    useEffect(() => {
        if (sitio && sitio.ubicacion_lat && sitio.ubicacion_lon && mapContainer.current) {

            mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

            if (!map.current) {
                map.current = new mapboxgl.Map({
                    container: mapContainer.current,
                    style: 'mapbox://styles/mapbox/streets-v12',
                    center: [parseFloat(sitio.ubicacion_lon), parseFloat(sitio.ubicacion_lat)],
                    zoom: 15
                });

                new mapboxgl.Marker({ color: '#d90429' })
                    .setLngLat([parseFloat(sitio.ubicacion_lon), parseFloat(sitio.ubicacion_lat)])
                    .addTo(map.current);
            }

            return () => {
                if (map.current) {
                    map.current.remove();
                    map.current = null;
                }
            };
        }
    }, [sitio]);

    if (cargando) return <h2 className="detalle-error">Cargando maravilla turística... 🏞️</h2>;

    if (!sitio) {
        return (
            <div className="detalle-error">
                <h2>Ups, este lugar no existe bro.</h2>
                <Link to="/" className="btn-regresar">⬅ Regresar al inicio</Link>
            </div>
        );
    }

    return (
        <div className="detalle-container">
            <Link to="/" className="btn-regresar">⬅ Regresar a Sitios</Link>
            <h1 className="detalle-titulo">{sitio.nombre}</h1>
            <div className="detalle-imagen-wrapper">
                <img src={sitio.imagen} alt={sitio.nombre} className="detalle-imagen" />
            </div>
            <div className="detalle-info-box">
                <div className="detalle-descripcion-seccion">
                    <h3>Descripción</h3>
                    <p>{sitio.descripcion}</p>
                    <div className="detalle-recommendations">
                        <strong>Recomendaciones:</strong> {sitio.recomendaciones}
                    </div>
                </div>
                <div className="detalle-precio-seccion">
                    <h4>Dificultad</h4>
                    <p className="precio-destacado" style={{ color: sitio.dificultad === 'Alta' ? 'red' : '#d90429' }}>{sitio.dificultad}</p>
                    <h4 style={{ marginTop: '10px' }}>Costo de Acceso</h4>
                    <p>{sitio.costo_acceso > 0 ? `$${sitio.costo_acceso} MXN` : "¡Entrada Libre! ✨"}</p>
                </div>
            </div>

            {/* SECCIÓN DEL MAPA */}
            {sitio.ubicacion_lat && sitio.ubicacion_lon ? (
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

export default SitioDetails;