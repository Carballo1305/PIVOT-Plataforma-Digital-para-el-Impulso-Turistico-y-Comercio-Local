import React from 'react';
import { Link } from 'react-router-dom';
import './suscription.css';

function Suscription() {
    
    const manejarPago = () => {
        alert("💳 ¡Redirigiendo a pasarela de pago...!\n\n(Nota: Módulo de pagos con tarjeta en construcción para la Versión 2.0 🚀)");
    };

    return (
        <div className="suscription-wrapper">
            <div className="top-bar-left">
                <Link to="/" className="btn-regresar-suscripcion">⬅ Regresar al inicio</Link>
            </div>

            <div className="suscription-header">
                <h1 className="suscription-title">Impulsa tu Negocio en Pivot</h1>
                <p className="suscription-subtitle">
                    Llega a miles de turistas y destaca sobre la competencia. Elige el plan que mejor se adapte al crecimiento de tu lugar.
                </p>
            </div>

            <div className="planes-grid">
                
                <div className="plan-card">
                    <h2 className="plan-name">Estándar</h2>
                    <div className="plan-price">$0 <span>/ mes</span></div>
                    
                    <ul className="plan-features">
                        <li>✔️ Perfil básico de tu negocio</li>
                        <li>✔️ Aparecer en el catálogo general</li>
                        <li>✔️ Recibir reseñas de turistas</li>
                        <li>❌ Sin destacar en búsquedas</li>
                        <li>❌ Límite de 3 fotos por lugar</li>
                        <li>❌ Límite de 1 lugar     para publicar</li>
                    </ul>
                    
                    <button className="btn-plan btn-basico" disabled>
                        Plan Actual
                    </button>
                </div>

                <div className="plan-card premium">
                    <div className="premium-badge">Más Popular 👑</div>
                    <h2 className="plan-name">Premium</h2>
                    <div className="plan-price">$299 <span>/ mes</span></div>
                    
                    <ul className="plan-features">
                        <li>⭐ <strong>Insignia de Negocio Verificado</strong></li>
                        <li>🚀 Posicionamiento #1 en búsquedas locales</li>
                        <li>📸 Galería de fotos ilimitada</li>
                        <li>📊 Estadísticas de visitas a tu perfil</li>
                        <li>🎧 Soporte prioritario 24/7</li>
                        <li>🚀 Sin limite de lugares publicados</li>
                    </ul>
                    
                    <button className="btn-plan btn-premium" onClick={manejarPago}>
                        Adquirir Premium
                    </button>
                </div>

            </div>
        </div>
    );
}

export default Suscription;