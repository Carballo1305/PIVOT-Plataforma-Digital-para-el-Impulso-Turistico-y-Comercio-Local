import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './addBusiness.css';
import './editBusiness.css'; 
import { apiUrl } from '../api';

function EditBusiness() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Estados Generales
    const [nombre, setNombre] = useState('');
    const [categoria, setCategoria] = useState('1'); 
    const [descripcion, setDescripcion] = useState('');
    const [imagen, setImagen] = useState('');
    const [latitud, setLatitud] = useState('');
    const [longitud, setLongitud] = useState('');

    // Estados Específicos
    const [precioPorNoche, setPrecioPorNoche] = useState('');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [estrellas, setEstrellas] = useState('3');
    const [tipoComida, setTipoComida] = useState('');
    const [horarioApertura, setHorarioApertura] = useState('');
    const [horarioCierre, setHorarioCierre] = useState('');
    const [servicioDomicilio, setServicioDomicilio] = useState('0');
    const [costoAcceso, setCostoAcceso] = useState('0');
    const [dificultad, setDificultad] = useState('Baja');
    const [recomendaciones, setRecomendaciones] = useState('');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('usuarioPivot'));
        if (!user || user.rol === 'turista') {
            navigate('/');
            return;
        }
        setUsuario(user);

        fetch(apiUrl(`businesses/${encodeURIComponent(id)}`))
            .then(res => res.json())
            .then(data => {
                if(data.success) {
                    const n = data.data;
                    setNombre(n.nombre_negocio);
                    setCategoria(n.id_categoria.toString());
                    setDescripcion(n.descripcion);
                    setImagen(n.imagen);
                    setLatitud(n.ubicacion_lat ?? '');
                    setLongitud(n.ubicacion_lon ?? '');

                    if(n.id_categoria == 1) {
                        setPrecioPorNoche(n.precio_por_noche);
                        setCheckIn(n.hora_check_in ? n.hora_check_in.substring(0,5) : '');
                        setCheckOut(n.hora_check_out ? n.hora_check_out.substring(0,5) : '');
                        setEstrellas(n.estrellas);
                    } else if(n.id_categoria == 2) {
                        setTipoComida(n.tipo_comida);
                        setHorarioApertura(n.horario_apertura ? n.horario_apertura.substring(0,5) : '');
                        setHorarioCierre(n.horario_cierre ? n.horario_cierre.substring(0,5) : '');
                        setServicioDomicilio(n.servicio_domicilio);
                    } else if(n.id_categoria == 3) {
                        setCostoAcceso(n.costo_acceso);
                        setDificultad(n.dificultad);
                        setRecomendaciones(n.recomendaciones);
                    }
                    setCargando(false);
                } else {
                    alert("No se encontró el negocio.");
                    navigate('/MisNegocios');
                }
            })
            .catch(error => {
                console.error("Error al cargar el negocio:", error);
                alert("No se pudo cargar el negocio. Comprueba la conexión con el backend.");
                navigate('/misNegocios');
            });
    }, [id, navigate]);

    const manejarEnvio = (e) => {
        e.preventDefault();
        const datosNegocio = {
            id_usuario: usuario.id_usuario,
            nombre, id_categoria: categoria, descripcion, imagen,
            latitud, longitud,
            precio_noche: precioPorNoche, check_in: checkIn, check_out: checkOut, estrellas,
            tipo_comida: tipoComida, apertura: horarioApertura, cierre: horarioCierre, domicilio: servicioDomicilio,
            costo_acceso: costoAcceso, dificultad, recomendaciones
        };

        fetch(apiUrl(`businesses/${encodeURIComponent(id)}`), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosNegocio)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert(data.mensaje);
                navigate('/MisNegocios');
            } else {
                alert("Error: " + data.error);
            }
        })
        .catch(error => {
            console.error("Error al guardar el negocio:", error);
            alert("No se pudo conectar con el backend.");
        });
    };

    if (cargando) return <h2 className="loading-text">Cargando datos...</h2>;

    return (
        <div className="add-business-container">
            <div className="edit-business-header">
                <Link to="/MisNegocios" className="btn-regresar-fav" style={{ textDecoration: 'none', color: '#555', fontWeight: 'bold' }}>⬅ Regresar</Link>
                <h1 className="edit-business-title">✏️ Editar Negocio</h1>
            </div>
            
            <div className="edit-alert-warning">
                <strong>⚠️ Cuidado:</strong> Al guardar los cambios, el negocio volverá a estado &quot;Pendiente&quot; para ser revisado por un administrador.
            </div>

            <form className="business-form-card" onSubmit={manejarEnvio}>
                {/* COLUMNA IZQUIERDA */}
                <div className="form-section">
                    <div className="form-group">
                        <label>Nombre del Lugar</label>
                        <input type="text" className="form-input" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label>Categoría (No se puede cambiar)</label>
                        <select className="form-select" value={categoria} disabled style={{backgroundColor: '#eee'}}>
                            <option value="1">Hotel</option>
                            <option value="2">Restaurante</option>
                            <option value="3">Punto Turístico</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Descripción Corta</label>
                        <textarea className="form-textarea" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required></textarea>
                    </div>

                    <div className="form-row">
                        <div className="form-group form-col">
                            <label>Latitud (opcional)</label>
                            <input type="number" step="any" className="form-input" value={latitud} onChange={(e) => setLatitud(e.target.value)} />
                        </div>
                        <div className="form-group form-col">
                            <label>Longitud (opcional)</label>
                            <input type="number" step="any" className="form-input" value={longitud} onChange={(e) => setLongitud(e.target.value)} />
                        </div>
                    </div>

                    {/* VISTAS DINÁMICAS LIMPIAS */}
                    {categoria === '1' && (
                        <div className="dynamic-section dynamic-hotel">
                            <h4>Datos del Hotel</h4>
                            <div className="form-group">
                                <label>Precio por Noche (MXN)</label>
                                <input type="number" className="form-input" value={precioPorNoche} onChange={(e) => setPrecioPorNoche(e.target.value)} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group form-col">
                                    <label>Check-in</label>
                                    <input type="time" className="form-input" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                                </div>
                                <div className="form-group form-col">
                                    <label>Check-out</label>
                                    <input type="time" className="form-input" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Estrellas</label>
                                <select className="form-select" value={estrellas} onChange={(e) => setEstrellas(e.target.value)}>
                                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Estrellas</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {categoria === '2' && (
                        <div className="dynamic-section dynamic-restaurant">
                            <h4>Datos del Restaurante</h4>
                            <div className="form-group">
                                <label>Tipo de Comida</label>
                                <input type="text" className="form-input" value={tipoComida} onChange={(e) => setTipoComida(e.target.value)} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group form-col">
                                    <label>Apertura</label>
                                    <input type="time" className="form-input" value={horarioApertura} onChange={(e) => setHorarioApertura(e.target.value)} />
                                </div>
                                <div className="form-group form-col">
                                    <label>Cierre</label>
                                    <input type="time" className="form-input" value={horarioCierre} onChange={(e) => setHorarioCierre(e.target.value)} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>¿Tiene Servicio a Domicilio?</label>
                                <select className="form-select" value={servicioDomicilio} onChange={(e) => setServicioDomicilio(e.target.value)}>
                                    <option value="0">No</option><option value="1">Sí</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {categoria === '3' && (
                        <div className="dynamic-section dynamic-site">
                            <h4>Datos del Sitio</h4>
                            <div className="form-group">
                                <label>Costo de Acceso (0 si es gratis)</label>
                                <input type="number" className="form-input" value={costoAcceso} onChange={(e) => setCostoAcceso(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Dificultad</label>
                                <select className="form-select" value={dificultad} onChange={(e) => setDificultad(e.target.value)}>
                                    <option value="Baja">Baja</option><option value="Media">Media</option><option value="Alta">Alta</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Recomendaciones</label>
                                <textarea className="form-textarea" value={recomendaciones} onChange={(e) => setRecomendaciones(e.target.value)}></textarea>
                            </div>
                        </div>
                    )}
                </div>

                {/* COLUMNA DERECHA */}
                <div className="form-section">
                    <div className="form-group">
                        <label>URL de la Foto de Portada</label>
                        <input type="url" maxLength={2048} className="form-input" value={imagen} onChange={(e) => setImagen(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Vista Previa</label>
                        <div className="image-preview-box">
                            {imagen ? <img src={imagen} alt="Vista" /> : <span>Pega la URL 📸</span>}
                        </div>
                    </div>
                </div>

                <button type="submit" className="btn-submit-business">Guardar Cambios 💾</button>
            </form>
        </div>
    );
}
export default EditBusiness;