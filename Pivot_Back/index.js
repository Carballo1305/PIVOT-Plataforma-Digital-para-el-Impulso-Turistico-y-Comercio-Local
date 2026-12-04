const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');

// Importar controladores
const { actualizarPerfil, login, registro } = require('./controllers/usuario_controller');
const { 
    getHoteles, getRestaurantes, getSitios, 
    getFavoritos, getMisFavoritos, setFavorito
} = require('./controllers/negocio_controller');
const {
    getMisNegocios, deleteNegocio, upgradeRole, getNegocio,
    addNegocio, updateNegocio, getPendientes, procesarNegocio, getAmenidades
} = require('./controllers/gestion_controller');


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ success: true, service: 'pivot-backend' });
});

app.post('/api/auth/register', registro);
app.post('/api/auth/login', login);
app.patch('/api/users/:id', actualizarPerfil);
app.post('/api/users/:userId/provider', upgradeRole);

app.get('/api/businesses/hotels', getHoteles);
app.get('/api/businesses/restaurants', getRestaurantes);
app.get('/api/businesses/tourist-spots', getSitios);
app.get('/api/amenities', getAmenidades);
app.get('/api/businesses/managed', getMisNegocios);
app.get('/api/businesses/:id', getNegocio);
app.post('/api/businesses', addNegocio);
app.put('/api/businesses/:id', updateNegocio);
app.delete('/api/businesses/:id', deleteNegocio);

app.get('/api/users/:userId/favorites/ids', getFavoritos);
app.get('/api/users/:userId/favorites', getMisFavoritos);
app.route('/api/users/:userId/favorites/:businessId')
    .put(setFavorito)
    .delete(setFavorito);

app.get('/api/admin/businesses/pending', getPendientes);
app.patch('/api/admin/businesses/:id', procesarNegocio);

// Server
const PORT = Number(process.env.PORT) || 3000;

sequelize.authenticate()
    .then(() => {
        console.log('Conexión a la base de datos establecida.');
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('No se pudo conectar a la base de datos:', error);
        process.exitCode = 1;
    });