import React from 'react';
import Hotel from '../Views-Props/hotel.jsx';
import Restaurant from '../Views-Props/restaurant.jsx';
import TouristSpot from '../Views-Props/touristSpot.jsx';


//VIEWSSS, el cambio de body para rapido cambio
const Body = ({ currentView }) => {
    return (
        <main style={{ height: 'auto', paddingTop: 'auto', background: '#f7f7f7' }}>
            
            {currentView === 'hoteles' && (
                <div>
                    <h1>Hoteles</h1>
                    <Hotel />
                </div>
            )}

            {currentView === 'restaurantes' && (
                <div>
                    <h1>Restaurantes</h1>
                    <Restaurant />
                </div>
            )}

            {currentView === 'puntos' && (
                <div>
                    <h1>Puntos Turísticos</h1>
                    <TouristSpot />
                </div>
            )}

        </main>
    );
};

export default Body;