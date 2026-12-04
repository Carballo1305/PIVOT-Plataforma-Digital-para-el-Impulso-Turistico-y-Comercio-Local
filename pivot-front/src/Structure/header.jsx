import { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom'; 
import Fuse from 'fuse.js';
import { useDebounce } from 'use-debounce';
import './header.css';
import MenuPop from '../Pop-up/menu-pop-up';
import lupa from '../icons/lupa-icon-white.png';
import icon from '../icons/icon_pivot.png';
import Clima from './Clima.jsx';
import './Clima.css';
import { apiUrl } from '../api';

const businessCategories = [
    { endpoint: 'businesses/hotels', category: 'Hotel', route: 'hotel' },
    { endpoint: 'businesses/restaurants', category: 'Restaurante', route: 'restaurante' },
    { endpoint: 'businesses/tourist-spots', category: 'Sitio turístico', route: 'sitio' },
];

const Header = ({ changeView }) => {
    const navigate = useNavigate();
    const [isScrolled, setIsScrolled] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedQuery] = useDebounce(searchQuery, 300);
    const [businesses, setBusinesses] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [catalogLoaded, setCatalogLoaded] = useState(false);
    const [searchRetry, setSearchRetry] = useState(0);
    const [usuario, setUsuario] = useState(null);
    const headerRef = useRef(null);

    const fuse = useMemo(() => new Fuse(businesses, {
        keys: [
            { name: 'nombre', weight: 0.8 },
            { name: 'categoria', weight: 0.2 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
        minMatchCharLength: 2,
    }), [businesses]);

    const searchResults = useMemo(() => {
        const query = debouncedQuery.trim();
        return query.length >= 2
            ? fuse.search(query).slice(0, 8).map(({ item }) => item)
            : [];
    }, [debouncedQuery, fuse]);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('usuarioPivot');
        if (usuarioGuardado) {
            setUsuario(JSON.parse(usuarioGuardado));
        }

        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (!searchOpen || catalogLoaded) return undefined;

        const controller = new AbortController();
        setSearchLoading(true);
        setSearchError('');

        Promise.all(businessCategories.map(async ({ endpoint, category, route }) => {
            const response = await fetch(apiUrl(endpoint), { signal: controller.signal });
            if (!response.ok) {
                throw new Error(`No se pudieron cargar los resultados (${response.status}).`);
            }

            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error('El servidor devolvió un formato de resultados no válido.');
            }

            return data.map((business) => ({
                ...business,
                categoria: category,
                ruta: route,
            }));
        }))
            .then((catalogs) => {
                setBusinesses(catalogs.flat());
                setCatalogLoaded(true);
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    console.error('Error al cargar los negocios para búsqueda:', error);
                    setSearchError('No se pudieron cargar los lugares. Intenta de nuevo.');
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setSearchLoading(false);
            });

        return () => controller.abort();
    }, [searchOpen, catalogLoaded, searchRetry]);

    useEffect(() => {
        if (!searchOpen) return undefined;

        const handleOutsideClick = (event) => {
            if (!headerRef.current?.contains(event.target)) setSearchOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setSearchOpen(false);
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [searchOpen]);

    const handleTabClick = (viewName) => {
        changeView(viewName);
        setSearchOpen(false);
        navigate('/');
    };

    const handleLogoClick = () => {
        changeView('hoteles');
        setSearchOpen(false);
    };

    const openSearch = () => {
        setSearchOpen(true);
        setSearchError('');
    };

    const handleBusinessClick = (business) => {
        setSearchOpen(false);
        setSearchQuery('');
        navigate(`/${business.ruta}/${business.id}`);
    };

    return (
        <header className={`header ${isScrolled ? 'scrolled' : ''}`} ref={headerRef}>
            
            <div className="top-nav">
                
                {/* div sde la IZQUIERDA (Logo y api del Clima) */}
                <div className="top-nav-col col-left">
                    <Link to="/" className="logo logo-home-link" aria-label="Ir al inicio" onClick={handleLogoClick}>
                        <img src={icon} alt="Logo Pivot" className="logo-icon" />
                    </Link>
                    <div className='clima-wrapper'>
                        <Clima />
                    </div>
                </div>

                {/* div del CENTRO */}
                <div className="top-nav-col col-center">
                    
                    {/* BARRA COMPACTA */}
                    <button type="button" className="search-bar-compact" onClick={openSearch} aria-label="Abrir búsqueda de lugares">
                        <span className="compact-links">Hoteles <span aria-hidden="true">|</span> Restaurantes <span aria-hidden="true">|</span> Experiencias</span>
                        <span className="search-btn-small" aria-hidden="true">
                            <img src={lupa} alt="" />
                        </span>
                    </button>

                    {/* BARRA EXPANDIDA (default) */}
                    <div className="search-bar-expanded">
                        <button className="search-tab" onClick={() => handleTabClick('hoteles')}>
                            <div className="tab-text">
                                <strong>Hoteles</strong>
                                <span>Buscar hospedaje</span>
                            </div>
                        </button>
                        <div className="divider"></div>
                        <button className="search-tab" onClick={() => handleTabClick('restaurantes')}>
                            <div className="tab-text">
                                <strong>Restaurantes</strong>
                                <span>Buscar restaurantes</span>
                            </div>
                        </button>
                        <div className="divider"></div>
                        <button className="search-tab" onClick={() => handleTabClick('puntos')}>
                            <div className="tab-text">
                                <strong>Puntos Turisticos</strong>
                                <span>Vive experiencias únicas</span>
                            </div>
                        </button>
                        <button type="button" className="search-action-btn" onClick={openSearch} aria-label="Buscar lugares">
                            <img src={lupa} alt="" />
                        </button>
                    </div>

                    {searchOpen && (
                        <section className="search-results-panel" aria-label="Búsqueda de lugares">
                            <div className="search-input-wrap">
                                <img src={lupa} alt="" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="Busca hoteles, restaurantes y sitios turísticos"
                                    aria-label="Buscar lugares"
                                    autoComplete="off"
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    className="search-close-btn"
                                    onClick={() => {
                                        setSearchOpen(false);
                                        setSearchQuery('');
                                    }}
                                    aria-label="Cerrar búsqueda"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="search-results-list" aria-live="polite">
                                {searchLoading && <p className="search-status">Cargando lugares...</p>}
                                {!searchLoading && searchError && (
                                    <div className="search-status search-error">
                                        <span>{searchError}</span>
                                        <button type="button" onClick={() => setSearchRetry((retry) => retry + 1)}>
                                            Reintentar
                                        </button>
                                    </div>
                                )}
                                {!searchLoading && !searchError && searchQuery.trim().length < 2 && (
                                    <p className="search-status">Escribe al menos 2 caracteres para buscar.</p>
                                )}
                                {!searchLoading && !searchError && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                                    <p className="search-status">No encontramos lugares con ese nombre.</p>
                                )}
                                {!searchLoading && !searchError && searchResults.map((business) => (
                                    <button
                                        type="button"
                                        className="search-result-card"
                                        key={`${business.ruta}-${business.id}`}
                                        onClick={() => handleBusinessClick(business)}
                                    >
                                        <span className="search-result-image">
                                            {business.imagen
                                                ? <img src={business.imagen} alt="" />
                                                : <span className="search-result-placeholder" aria-hidden="true">P</span>}
                                            <span className={`branch-category-badge category-${business.ruta}`}>
                                                {business.categoria}
                                            </span>
                                        </span>
                                        <span className="search-result-name">{business.nombre}</span>
                                        <span className="search-result-arrow" aria-hidden="true">›</span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                </div>

                {/*Usuario y Menu */}
                <div className="top-nav-col col-right">
                    <div className="user-menu">
                        {usuario ? (
                            <div className="profile-section">
                                <span className='user-name'>
                                    Hola, {usuario.nombre_completo.split(' ')[0]}
                                </span>
                                <Link to="/menuUser">
                                    <img 
                                        src={usuario.foto_perfil === 'default.jpg' 
                                            ? 'https://cdn-icons-png.flaticon.com/512/149/149071.png' 
                                            : usuario.foto_perfil} 
                                        alt="Perfil" 
                                        className="profile-pic"
                                    />
                                </Link>
                            </div>
                        ) : (
                            <div className="login-section">
                                <Link to="/login" className="login-link">Iniciar Sesión</Link>
                                <Link to="/register" className="register-link">Registrarse</Link>
                            </div>
                        )}
                        <MenuPop />
                    </div>
                </div>
            
            </div>

        </header>
    );
};

export default Header;