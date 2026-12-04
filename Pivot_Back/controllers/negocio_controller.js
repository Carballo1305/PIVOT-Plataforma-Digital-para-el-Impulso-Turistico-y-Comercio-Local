const sequelize = require('../config/db');

const validarIdUsuario = (idUsuario) =>
    idUsuario !== undefined && idUsuario !== null && String(idUsuario).trim() !== '';

// OBTENCION DE HOTELES PROPORCIONADOS POR LA DB

const getHoteles = async (req, res) => {
    try {
        const [resultados] = await sequelize.query(`
            SELECT n.id_negocio AS id, n.nombre_negocio AS nombre, g.ruta_foto AS imagen
            FROM negocios n
            LEFT JOIN galeria_negocio g ON n.id_negocio = g.id_negocio AND g.es_portada = 1
            WHERE n.id_categoria = 1 AND n.estado = 'aprobado' AND n.deleted_at IS NULL
        `);
        res.json(resultados);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener hoteles' });
    }
};

// OBTENCION DE RESTAURANTES PROPORCIONADOS POR LA DB

const getRestaurantes = async (req, res) => {
    try {
        const [resultados] = await sequelize.query(`
            SELECT n.id_negocio AS id, n.nombre_negocio AS nombre, g.ruta_foto AS imagen
            FROM negocios n
            LEFT JOIN galeria_negocio g ON n.id_negocio = g.id_negocio AND g.es_portada = 1
            WHERE n.id_categoria = 2 AND n.estado = 'aprobado' AND n.deleted_at IS NULL
        `);
        res.json(resultados);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener restaurantes' });
    }
};

// OBTENCION DE SITIOS TURISTICOS PROPORCIONADOS POR LA DB

const getSitios = async (req, res) => {
    try {
        const [resultados] = await sequelize.query(`
            SELECT n.id_negocio AS id, n.nombre_negocio AS nombre, g.ruta_foto AS imagen
            FROM negocios n
            LEFT JOIN galeria_negocio g ON n.id_negocio = g.id_negocio AND g.es_portada = 1
            WHERE n.id_categoria = 3 AND n.estado = 'aprobado' AND n.deleted_at IS NULL
        `);
        res.json(resultados);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener sitios' });
    }
};

// FAVORITOS: Carga de favoritos
const getFavoritos = async (req, res) => {
    try {
        const idUsuario = req.params.userId;
        if (!validarIdUsuario(idUsuario)) {
            return res.status(400).json({ error: 'El id de usuario es obligatorio.' });
        }
        const [resultados] = await sequelize.query(`
            SELECT id_negocio FROM favoritos WHERE id_usuario = ?
        `, { replacements: [idUsuario] });
        
        const arrayIds = resultados.map(fav => fav.id_negocio);
        res.json(arrayIds);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener favoritos' });
    }
};

const getMisFavoritos = async (req, res) => {
    try {
        const idUsuario = req.params.userId;
        if (!validarIdUsuario(idUsuario)) {
            return res.status(400).json({ success: false, error: 'El id de usuario es obligatorio.' });
        }
        const [resultados] = await sequelize.query(`
            SELECT n.id_negocio AS id, n.nombre_negocio AS nombre, c.nombre AS categoria,
                   g.ruta_foto AS imagen
            FROM favoritos f
            JOIN negocios n ON n.id_negocio = f.id_negocio
            JOIN categorias c ON c.id_categoria = n.id_categoria
            LEFT JOIN galeria_negocio g ON g.id_negocio = n.id_negocio AND g.es_portada = 1
            WHERE f.id_usuario = ? AND n.deleted_at IS NULL
            ORDER BY f.fecha_agregado DESC
        `, { replacements: [idUsuario] });
        res.json({ success: true, data: resultados });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al obtener favoritos.' });
    }
};

// FAVORITOS: Agregar o quitar favoritos
const setFavorito = async (req, res) => {
    try {
        const { userId, businessId } = req.params;
        if (!validarIdUsuario(userId) || !businessId) {
            return res.status(400).json({ success: false, error: 'El usuario y el negocio son obligatorios.' });
        }

        if (req.method === 'DELETE') {
            await sequelize.query(`
                DELETE FROM favoritos WHERE id_usuario = ? AND id_negocio = ?
            `, { replacements: [userId, businessId] });
            return res.json({ success: true, mensaje: 'Eliminado de favoritos' });
        } else {
            await sequelize.query(`
                INSERT IGNORE INTO favoritos (id_usuario, id_negocio) VALUES (?, ?)
            `, { replacements: [userId, businessId] });
            return res.json({ success: true, mensaje: 'Agregado a favoritos' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al modificar favoritos' });
    }
};

module.exports = {
    getHoteles,
    getRestaurantes,
    getSitios,
    getFavoritos,
    getMisFavoritos,
    setFavorito
};