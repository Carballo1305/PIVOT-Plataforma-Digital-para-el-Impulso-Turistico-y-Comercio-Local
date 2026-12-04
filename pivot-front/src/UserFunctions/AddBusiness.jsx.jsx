import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './addBusiness.css';
import { apiUrl } from '../api';

function AddBusiness() {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    
    // Estados Coordenadas
    const [latitud, setLatitud] = useState('');
    const [longitud, setLongitud] = useState('');

    // Estados Generales 
    const [nombre, setNombre] = useState('');
    const [categoria, setCategoria] = useState('1'); // 1: Hotel, 2: Restaurante, 3: Sitio
    const [descripcion, setDescripcion] = useState('');
    const [imagen, setImagen] = useState('');

    // Estados Específicos para HOTELES 
    const [precioPorNoche, setPrecioPorNoche] = useState('');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [estrellas, setEstrellas] = useState('3');

    // Estados Específicos para RESTAURANTES
    const [tipoComida, setTipoComida] = useState('');
    const [horarioApertura, setHorarioApertura] = useState('');
    const [horarioCierre, setHorarioCierre] = useState('');
    const [servicioDomicilio, setServicioDomicilio] = useState('0'); // 0 = No, 1 = Sí

    // Estados Específicos para SITIOS TURÍSTICOS
    const [costoAcceso, setCostoAcceso] = useState('0');
    const [dificultad, setDificultad] = useState('Baja');
    const [recomendaciones, setRecomendaciones] = useState('');

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            const user = JSON.parse(usuarioGuardado);
            if (user.rol === 'turista') {
                alert("Acceso denegado. Solo los Proveedores pueden publicar negocios.");
                navigate('/');
            } else {
                setUsuario(user);
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const manejarEnvio = (e) => {
        e.preventDefault();

        // Validacion
        if (categoria === '2' && !tipoComida) {
            alert("Necesitas poner el tipo de comida para el restaurante.");
            return;
        }

        const datosNegocio = {
            id_usuario: usuario.id_usuario,
            nombre: nombre,
            id_categoria: categoria,
            descripcion: descripcion,
            imagen: imagen,
            latitud: latitud,
            longitud: longitud,

            precio_noche: precioPorNoche,
            check_in: checkIn,
            check_out: checkOut,
            estrellas: estrellas,

            tipo_comida: tipoComida,
            apertura: horarioApertura,
            cierre: horarioCierre,
            domicilio: servicioDomicilio,

            costo_acceso: costoAcceso,
            dificultad: dificultad,
            recomendaciones: recomendaciones
        };

        fetch(apiUrl('businesses'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosNegocio)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert(data.mensaje);
                navigate('/misNegocios');
            } else {
                alert("Error: " + data.error);
            }
        })
        .catch(err => {
            console.error(err);
            alert("No se pudo conectar con el backend. Confirma que pivot-backend esté ejecutándose en el puerto 3000.");
        });
    };

    if (!usuario) return null;

    return (
        <div className="add-business-container">
            <div className="add-business-header">
                <Link to="/" className="btn-regresar-fav" style={{ textDecoration: 'none', color: '#555', fontWeight: 'bold' }}>⬅ Regresar</Link>
                <h1 className="add-business-title">Publicar Nuevo Negocio</h1>
            </div>

            <form className="business-form-card" onSubmit={manejarEnvio}>
                
                {/*Textos y Categoría */}
                <div className="form-section">
                    <div className="form-group">
                        <label>Nombre del Lugar</label>
                        <input type="text" className="form-input" placeholder="Ej. Hotel Posada..." value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label>Categoría</label>
                        <select className="form-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                            <option value="1">Hotel</option>
                            <option value="2">Restaurante</option>
                            <option value="3">Punto Turístico</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Descripción Corta</label>
                        <textarea className="form-textarea" placeholder="¿Por qué deberían visitarlo?" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required></textarea>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px', marginBottom: '15px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Latitud (MapBox)</label>
                            <input 
                                type="number" 
                                step="any" 
                                className="form-input" 
                                placeholder="Ej. 20.2796" 
                                value={latitud} 
                                onChange={(e) => setLatitud(e.target.value)} 
                                required 
                            />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>Longitud (MapBox)</label>
                            <input 
                                type="number" 
                                step="any" 
                                className="form-input" 
                                placeholder="Ej. -97.9548" 
                                value={longitud} 
                                onChange={(e) => setLongitud(e.target.value)} 
                                required 
                            />
                        </div>
                    </div>

                    {/*CAMPOS PARA HOTELES */}
                    {categoria === '1' && (
                        <div style={{ backgroundColor: '#f0fdf4', padding: '15px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#166534' }}>Datos del Hotel</h4>
                            
                            <div className="form-group">
                                <label>Precio por Noche (Promedio en MXN)</label>
                                <input type="number" className="form-input" value={precioPorNoche} onChange={(e) => setPrecioPorNoche(e.target.value)} required />
                            </div>
                            
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Check-in</label>
                                    <input type="time" className="form-input" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Check-out</label>
                                    <input type="time" className="form-input" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Estrellas</label>
                                <select className="form-select" value={estrellas} onChange={(e) => setEstrellas(e.target.value)}>
                                    <option value="1">1 Estrella</option>
                                    <option value="2">2 Estrellas</option>
                                    <option value="3">3 Estrellas</option>
                                    <option value="4">4 Estrellas</option>
                                    <option value="5">5 Estrellas</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* CAMPOS PARA RESTAURANTES */}
                    {categoria === '2' && (
                        <div style={{ backgroundColor: '#fff7ed', padding: '15px', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#9a3412' }}>Datos del Restaurante</h4>
                            
                            <div className="form-group">
                                <label>Tipo de Comida</label>
                                <input type="text" className="form-input" placeholder="Ej. Tacos, Mariscos..." value={tipoComida} onChange={(e) => setTipoComida(e.target.value)} required />
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Apertura</label>
                                    <input type="time" className="form-input" value={horarioApertura} onChange={(e) => setHorarioApertura(e.target.value)} />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Cierre</label>
                                    <input type="time" className="form-input" value={horarioCierre} onChange={(e) => setHorarioCierre(e.target.value)} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>¿Tiene Servicio a Domicilio?</label>
                                <select className="form-select" value={servicioDomicilio} onChange={(e) => setServicioDomicilio(e.target.value)}>
                                    <option value="0">No</option>
                                    <option value="1">Sí</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* CAMPOS PARA SITIOS TURÍSTICOS */}
                    {categoria === '3' && (
                        <div style={{ backgroundColor: '#eff6ff', padding: '15px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#1e40af' }}>Datos del Sitio Turístico</h4>
                            
                            <div className="form-group">
                                <label>Costo de Acceso (Pon 0 si es gratis)</label>
                                <input type="number" className="form-input" value={costoAcceso} onChange={(e) => setCostoAcceso(e.target.value)} required />
                            </div>

                            <div className="form-group">
                                <label>Dificultad de Acceso</label>
                                <select className="form-select" value={dificultad} onChange={(e) => setDificultad(e.target.value)}>
                                    <option value="Baja">Baja (Fácil de llegar, apto para todos)</option>
                                    <option value="Media">Media (Requiere caminata moderada)</option>
                                    <option value="Alta">Alta (Requiere condición física/equipo)</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Recomendaciones para el turista</label>
                                <textarea className="form-textarea" placeholder="Ej. Llevar repelente, zapatos cómodos..." value={recomendaciones} onChange={(e) => setRecomendaciones(e.target.value)}></textarea>
                            </div>
                        </div>
                    )}
                </div>

                {/* Imagen */}
                <div className="form-section">
                    <div className="form-group">
                        <label>URL de la Foto de Portada</label>
                        <input type="url" maxLength={2048} className="form-input" placeholder="Pega el link de la foto" value={imagen} onChange={(e) => setImagen(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label>Vista Previa</label>
                        <div className="image-preview-box">
                            {imagen ? <img src={imagen} alt="Vista previa" /> : <span>Pega la URL arriba 📸</span>}
                        </div>
                    </div>
                </div>

                <button type="submit" className="btn-submit-business">Enviar a Revisión 🚀</button>
            </form>
        </div>
    );
}

export default AddBusiness;