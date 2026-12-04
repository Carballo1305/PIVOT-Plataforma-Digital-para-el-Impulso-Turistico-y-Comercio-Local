import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './misNegocios.css';
import { apiUrl } from '../api';

function MisNegocios() {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [negocios, setNegocios] = useState([]);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            const user = JSON.parse(usuarioGuardado);
            
            if (user.rol === 'turista') {
                alert("🛑 Área exclusiva para Proveedores y Administradores.");
                navigate('/');
            } else {
                setUsuario(user);
                cargarMisNegocios(user.id_usuario);
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const cargarMisNegocios = (idUsuario) => {
        fetch(apiUrl(`businesses/managed?userId=${encodeURIComponent(idUsuario)}`))
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setNegocios(data.data);
                } else {
                    console.error("Error del servidor:", data.error);
                }
            })
            .catch(err => console.error("Error de conexión:", err));
    };

    const eliminarNegocio = (idNegocio, nombreNegocio) => {
        const confirmacion1 = window.confirm(`¿Estás seguro de que deseas eliminar "${nombreNegocio}"?`);
        if (!confirmacion1) return;

        const confirmacion2 = window.confirm("⚠️ ADVERTENCIA: Esta acción no se puede deshacer. Se borrará toda la información, fotos y favoritos. ¿Confirmar?");
        if (!confirmacion2) return;

        const datos = {
            id_negocio: idNegocio,
            id_usuario: usuario.id_usuario,
            rol: usuario.rol 
        };

        fetch(apiUrl(`businesses/${encodeURIComponent(idNegocio)}`), {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert(data.mensaje);
                setNegocios(negocios.filter(negocio => negocio.id_negocio !== idNegocio));
            } else {
                alert("Error: " + data.error);
            }
        })
        .catch(err => {
            console.error(err);
            alert("No se pudo conectar con el servidor.");
        });
    };

    const renderizarEstado = (estado) => {
        if (estado === 'aprobado') return <span className="status-badge status-aprobado">🟢 Aprobado</span>;
        if (estado === 'pendiente') return <span className="status-badge status-pendiente">🟡 En Revisión</span>;
        if (estado === 'rechazado') return <span className="status-badge status-rechazado">🔴 Rechazado</span>;
        return null;
    };

    if (!usuario) return null;

    // Título dinámico
    const esAdmin = usuario.rol === 'admin';
    const tituloPantalla = esAdmin ? "🌍 Gestión Global de Negocios" : "🏢 Mis Negocios";

    return (
        <div className="mis-negocios-container">
            <div className="mis-negocios-header">
                <div>
                    <Link to="/" className="btn-back-nav">⬅ Regresar</Link>
                    <h1 className="mis-negocios-title" style={esAdmin ? { color: '#b45309' } : {}}>{tituloPantalla}</h1>
                    {esAdmin && <p style={{ color: '#666', marginTop: '5px' }}>Modo Administrador: Tienes control total sobre todos los lugares.</p>}
                </div>
                {!esAdmin && (
                    <Link to="/agregar-negocio" className="btn-add-new">+ Subir Nuevo Lugar</Link>
                )}
            </div>

            {negocios.length === 0 ? (
                <div className="empty-state-box">
                    <h2>Aún no hay negocios en la plataforma</h2>
                    <p>Cuando los proveedores suban lugares, aparecerán aquí.</p>
                </div>
            ) : (
                <div className="provider-grid">
                    {negocios.map((negocio) => (
                        <div className="provider-card" key={negocio.id_negocio}>
                            <img src={negocio.imagen} alt={negocio.nombre_negocio} className="provider-img" />
                            
                            <div className="provider-info">
                                <div className="provider-card-header">
                                    {renderizarEstado(negocio.estado)}
                                    
                                    <div className="action-buttons">
                                        <Link to={`/editBusiness/${negocio.id_negocio}`} className="btn-edit-business">
                                            ✏️ Editar
                                        </Link>
                                        <button 
                                            className="btn-delete-business" 
                                            onClick={() => eliminarNegocio(negocio.id_negocio, negocio.nombre_negocio)}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                                
                                <span className="provider-category-label">
                                    Categoría: <strong>{negocio.categoria}</strong>
                                </span>
                                
                                <h3 className="provider-business-name">{negocio.nombre_negocio}</h3>

                                {esAdmin && (
                                    <div style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', marginBottom: '10px', display: 'inline-block' }}>
                                        👤 Subido por: {negocio.dueno}
                                    </div>
                                )}

                                <p className="provider-business-desc">
                                    {negocio.descripcion}
                                </p>
                                
                                {negocio.estado === 'rechazado' && negocio.razon_rechazo && (
                                    <div className="rejection-reason">
                                        <strong>⚠️ Motivo del rechazo:</strong>
                                        {negocio.razon_rechazo}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MisNegocios;