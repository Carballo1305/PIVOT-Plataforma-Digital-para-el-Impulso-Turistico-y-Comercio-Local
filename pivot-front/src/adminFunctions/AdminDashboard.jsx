import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './adminDashboard.css';
import { apiUrl } from '../api';

function AdminDashboard() {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState(null);
    const [pendientes, setPendientes] = useState([]);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            const user = JSON.parse(usuarioGuardado);

            // FILTRO DE SEGURIDAD MÁXIMO 👑
            if (user.rol !== 'admin') {
                alert("🛑 Acceso denegado. Área exclusiva para Administradores.");
                navigate('/');
            } else {
                setUsuario(user);
                fetch(apiUrl(`admin/businesses/pending?adminId=${encodeURIComponent(user.id_usuario)}`))
                    .then(res => res.json())
                    .then(data => {
                        if (Array.isArray(data)) {
                            setPendientes(data);
                        } else {
                            console.error("Error del servidor:", data.error);
                        }
                    })
                    .catch(err => console.error("Error al cargar pendientes:", err));
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const procesarNegocio = (idNegocio, accion) => {
        let razon = "";

        // Si lo vas a rechazar, te obligamos a poner una razón
        if (accion === 'rechazado') {
            razon = window.prompt("Escribe la razón del rechazo (el proveedor verá este mensaje):");

            // Si le dio a "Cancelar" en la ventanita, detenemos todo
            if (razon === null) return;

            // Si lo dejó en blanco
            if (razon.trim() === "") {
                alert("Bro, debes escribir una razón para rechazarlo.");
                return;
            }
        } else {
            // Si es aprobar, solo confirmamos normal
            const confirmacion = window.confirm("¿Estás seguro de que quieres aprobar este lugar?");
            if (!confirmacion) return;
        }

        const datos = {
            accion: accion,
            id_admin: usuario.id_usuario,
            razon: razon // Mandamos la razón al backend
        };

        fetch(apiUrl(`admin/businesses/${encodeURIComponent(idNegocio)}`), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert(data.mensaje);
                    // Quitamos el negocio de la pantalla
                    setPendientes(pendientes.filter(negocio => negocio.id_negocio !== idNegocio));
                } else {
                    alert(data.error);
                }
            })
            .catch(err => console.error("Error:", err));
    };

    if (!usuario) return null;

    return (
        <div className="admin-container">
            <div className="admin-header">
                <Link to="/" className="btn-regresar-fav" style={{ textDecoration: 'none', color: '#555', fontWeight: 'bold' }}>
                    ⬅ Regresar
                </Link>
                <h1 className="admin-title">👑 Panel de Aprobación</h1>
                <p style={{ color: '#666' }}>Revisa las solicitudes de los proveedores antes de que aparezcan en PIVOT.</p>
            </div>

            {pendientes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                    <h2 style={{ color: '#94a3b8' }}>Todo limpio por aquí ✨</h2>
                    <p style={{ color: '#64748b' }}>No hay solicitudes pendientes de revisión.</p>
                </div>
            ) : (
                <div className="pending-grid">
                    {pendientes.map((negocio) => (
                        <div className="pending-card" key={negocio.id_negocio}>
                            <img src={negocio.imagen} alt={negocio.nombre_negocio} className="pending-img" />

                            <div className="pending-info">
                                <span className="pending-category">{negocio.categoria}</span>
                                <h3 style={{ margin: '10px 0', color: '#1e293b' }}>{negocio.nombre_negocio}</h3>
                                <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.4' }}>
                                    {negocio.descripcion}
                                </p>

                                <div className="pending-provider">
                                    <strong>👤 Subido por:</strong> {negocio.subido_por} <br />
                                    <strong>📧 Correo:</strong> {negocio.correo_proveedor}
                                </div>
                            </div>

                            <div className="pending-actions">
                                <button
                                    className="btn-reject"
                                    onClick={() => procesarNegocio(negocio.id_negocio, 'rechazado')}
                                >
                                    ❌ Rechazar
                                </button>
                                <button
                                    className="btn-approve"
                                    onClick={() => procesarNegocio(negocio.id_negocio, 'aprobado')}
                                >
                                    ✅ Aprobar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;