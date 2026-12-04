import { useEffect, useState } from "react";
import './Clima.css';

//Componente de api de clima
function Clima() {
    const [clima, setClima] = useState(null);
    const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
    const lat = 20.28;
    const lng = -97.96;

    useEffect(() => {
        if (!API_KEY) return; 
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric&lang=es`)
            .then(res => res.json())
            .then((data) => {
                setClima(data);
            })
            .catch((error) => console.log("Error:", error));
    }, [API_KEY]);


//WIDGET DEL CLIMA (si quieres mover cosas del css, es AQUI)
    return (
        <div className="widget-clima">
            {clima ? (
                <>
                    <img 
                        src={`https://openweathermap.org/img/wn/${clima.weather[0].icon}@2x.png`} 
                        alt="Clima icono" 
                        className="clima-icon" 
                    />
                    <div className="clima-info">
                        <span className="clima-temp">{Math.round(clima.main.temp)}°C</span>
                        <span className="clima-desc">{clima.weather[0].description}</span>
                    </div>
                </>
            ) : (
                <span className="clima-loading">Cargando...</span>
            )}
        </div>
    );
}

export default Clima;