import React from 'react';
import './Footer.css'; 

const Footer = () => {
    // Obtencion de año actual, para el copyright
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer-container">
            <div className="footer-content">
                
                {/* Columna 1: Logo y descripción */}
                <div className="footer-section brand">
                    <h2 className="footer-logo">PIVOT</h2>
                    <p>
                        Descubre los mejores hoteles, restaurantes y experiencias 
                        turísticas en un solo lugar. Tu próxima aventura comienza aquí.
                    </p>
                </div>

                {/* Columna 2: Enlaces de navegación */}
                <div className="footer-section links">
                    <h3>Explorar</h3>
                    <ul>
                        <li><a href="#">Hoteles</a></li>
                        <li><a href="#">Restaurantes</a></li>
                        <li><a href="#">Puntos Turísticos</a></li>
                        <li><a href="#">Sobre Nosotros</a></li>
                    </ul>
                </div>

                {/* Columna 3: Contacto o Soporte */}
                <div className="footer-section contact">
                    <h3>Contacto</h3>
                    <p>📧 soporte@pivot.com</p>
                    <p>📞 +52 555 123 4567</p>
                    <p>📍 Ciudad de México, México</p>
                </div>

            </div>

            {/* Parte inferior: Copyright */}
            <div className="footer-bottom">
                <p>&copy; {currentYear} PIVOT. Todos los derechos reservados.</p>
            </div>
        </footer>
    );
};

export default Footer;