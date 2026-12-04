import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './hotel-details.css';
import { apiUrl } from '../api';


//Todo surge a partir de Hotel-Details
function RestauranteDetails() {
    const { id } = useParams();
    const [restaurante, setRestaurante] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Referencias de MapBox
    const mapContainer = useRef(null);
    const map = useRef(null);

    useEffect(() => {
        fetch(apiUrl(`businesses/${encodeURIComponent(id)}`))
            .then(respuesta => respuesta.json())
            .then(datos => {
                setRestaurante(datos.success ? datos.data : null);
                setCargando(false);
            })
            .catch(error => {
                console.error("Error:", error);
                setCargando(false);
            });
    }, [id]);

    useEffect(() => {
        if (restaurante && restaurante.ubicacion_lat && restaurante.ubicacion_lon && mapContainer.current) {

            mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

            // Instanciar el mapa
            if (!map.current) {
                map.current = new mapboxgl.Map({
                    container: mapContainer.current,
                    style: 'mapbox://styles/mapbox/streets-v12',
                    center: [parseFloat(restaurante.ubicacion_lon), parseFloat(restaurante.ubicacion_lat)],
                    zoom: 15
                });

                // marcador rojito
                new mapboxgl.Marker({ color: '#d90429' })
                    .setLngLat([parseFloat(restaurante.ubicacion_lon), parseFloat(restaurante.ubicacion_lat)])
                    .addTo(map.current);
            }

            return () => {
                if (map.current) {
                    map.current.remove();
                    map.current = null;
                }
            };
        }
    }, [restaurante]);

    if (cargando) return <h2 className="detalle-error">Cargando restaurante... 🌮</h2>;

    if (!restaurante) {
        return (
            <div className="detalle-error">
                <h2>Ups, este restaurante no existe bro.</h2>
                <Link to="/" className="btn-regresar">⬅ Regresar al inicio</Link>
            </div>
        );
    }

    return (
        <div className="detalle-container">
            <Link to="/" className="btn-regresar">⬅ Regresar a Restaurantes</Link>
            <h1 className="detalle-titulo">{restaurante.nombre}</h1>
            <div className="detalle-imagen-wrapper">
                <img src={restaurante.imagen} alt={restaurante.nombre} className="detalle-imagen" />
            </div>
            <div className="detalle-info-box">
                <div className="detalle-descripcion-seccion">
                    <h3>Descripción</h3>
                    <p>{restaurante.descripcion}</p>
                    <p style={{ marginTop: '15px' }}><strong>Tipo de comida:</strong> {restaurante.tipo_comida}</p>
                    <p><strong>Servicio a domicilio:</strong> {restaurante.servicio_domicilio == 1 ? "Sí 🛵" : "No 🚶‍♂️"}</p>
                </div>
                <div className="detalle-precio-seccion">
                    <h4>Horario</h4>
                    <p className="precio-destacado">
                        {restaurante.horario_apertura ? restaurante.horario_apertura.substring(0, 5) : "--:--"} -
                        {restaurante.horario_cierre ? restaurante.horario_cierre.substring(0, 5) : "--:--"}
                    </p>
                </div>
            </div>

            {/*SECCIÓN DEL MAPA NATIVO DE MAPBOX*/}
            {restaurante.ubicacion_lat && restaurante.ubicacion_lon ? (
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

export default RestauranteDetails;