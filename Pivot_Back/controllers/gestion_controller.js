const crypto = require('crypto');
const sequelize = require('../config/db');
const { obtenerUsuarioConRoles, tieneRol } = require('../utils/roles');

const esIdValido = (id) => id !== undefined && id !== null && String(id).trim() !== '';

const obtenerUsuario = async (idUsuario) => {
    return obtenerUsuarioConRoles(idUsuario);
};

const getAmenidades = async (req, res) => {
    try {
        const [amenidades] = await sequelize.query(
            'SELECT id_amenidad, nombre, icono FROM amenidades ORDER BY nombre'
        );
        res.json({ success: true, data: amenidades });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al obtener las amenidades.' });
    }
};

const obtenerCamposNegocio = (body) => {
    const categoria = Number(body.id_categoria);
    if (!body.nombre || !body.descripcion || ![1, 2, 3].includes(categoria)) {
        return null;
    }

    const imagen = typeof body.imagen === 'string' ? body.imagen.trim() : '';

    return {
        nombre: String(body.nombre).trim(),
        categoria,
        descripcion: String(body.descripcion).trim(),
        imagen,
        latitud: body.latitud === '' || body.latitud === undefined ? null : Number(body.latitud),
        longitud: body.longitud === '' || body.longitud === undefined ? null : Number(body.longitud),
        precioNoche: body.precio_noche === '' ? 0 : Number(body.precio_noche),
        checkIn: body.check_in || null,
        checkOut: body.check_out || null,
        hotel24Horas: body.hotel_24_horas === true || body.hotel_24_horas === 1,
        estrellas: body.estrellas === '' ? null : Number(body.estrellas),
        tipoComida: body.tipo_comida ? String(body.tipo_comida).trim() : null,
        apertura: body.apertura || null,
        cierre: body.cierre || null,
        abierto24Horas: body.abierto_24_horas === true || body.abierto_24_horas === 1,
        domicilio: Number(body.domicilio) === 1 ? 1 : 0,
        costoAcceso: body.costo_acceso === '' ? 0 : Number(body.costo_acceso),
        sitio24Horas: body.sitio_24_horas === true || body.sitio_24_horas === 1,
        dificultad: body.dificultad || 'Baja',
        recomendaciones: body.recomendaciones || null,
        amenidades: Array.isArray(body.amenidades)
            ? body.amenidades.map(Number).filter((id) => Number.isInteger(id) && id > 0)
            : [],
        otrasAmenidades: typeof body.otras_amenidades === 'string'
            ? body.otras_amenidades.trim().slice(0, 500)
            : ''
    };
};

const validarCamposNegocio = (campos) => {
    if (!campos) return 'El nombre, la descripción y una categoría válida son obligatorios.';
    if (!campos.nombre || campos.nombre.length > 100) return 'El nombre debe tener entre 1 y 100 caracteres.';
    if (!campos.descripcion) return 'La descripción es obligatoria.';
    if (!campos.imagen) return 'La URL de la foto de portada es obligatoria.';
    if (campos.imagen.length > 2048) return 'La URL de la imagen no puede superar 2048 caracteres.';

    try {
        const urlImagen = new URL(campos.imagen);
        if (!['http:', 'https:'].includes(urlImagen.protocol)) {
            return 'La imagen debe usar una URL HTTP o HTTPS.';
        }
    } catch {
        return 'Escribe una URL válida para la imagen de portada.';
    }

    if (campos.latitud !== null && (!Number.isFinite(campos.latitud) || campos.latitud < -90 || campos.latitud > 90)) {
        return 'La latitud debe ser un número entre -90 y 90.';
    }
    if (campos.longitud !== null && (!Number.isFinite(campos.longitud) || campos.longitud < -180 || campos.longitud > 180)) {
        return 'La longitud debe ser un número entre -180 y 180.';
    }
    if (campos.categoria === 1 && (!Number.isFinite(campos.precioNoche) || campos.precioNoche < 0)) {
        return 'El precio por noche debe ser un número igual o mayor que cero.';
    }
    if (campos.categoria === 1 && (!Number.isInteger(campos.estrellas) || campos.estrellas < 1 || campos.estrellas > 5)) {
        return 'El hotel debe tener entre 1 y 5 estrellas.';
    }
    if (campos.categoria === 2 && (!campos.tipoComida || campos.tipoComida.length > 100)) {
        return 'El tipo de comida es obligatorio y no puede superar 100 caracteres.';
    }
    if (campos.categoria === 3 && (!Number.isFinite(campos.costoAcceso) || campos.costoAcceso < 0)) {
        return 'El costo de acceso debe ser un número igual o mayor que cero.';
    }
    if (campos.categoria === 3 && !['Baja', 'Media', 'Alta'].includes(campos.dificultad)) {
        return 'La dificultad debe ser Baja, Media o Alta.';
    }

    return null;
};

const guardarPortada = async (idNegocio, imagen, transaction) => {
    const [fotos] = await sequelize.query(
        'SELECT id_foto FROM galeria_negocio WHERE id_negocio = ? ORDER BY es_portada DESC LIMIT 1',
        { replacements: [idNegocio], transaction }
    );

    await sequelize.query(
        'UPDATE galeria_negocio SET es_portada = 0 WHERE id_negocio = ?',
        { replacements: [idNegocio], transaction }
    );

    if (fotos.length) {
        await sequelize.query(
            'UPDATE galeria_negocio SET ruta_foto = ?, es_portada = 1 WHERE id_foto = ?',
            { replacements: [imagen, fotos[0].id_foto], transaction }
        );
    } else {
        await sequelize.query(
            'INSERT INTO galeria_negocio (id_negocio, ruta_foto, es_portada) VALUES (?, ?, 1)',
            { replacements: [idNegocio, imagen], transaction }
        );
    }
};

const guardarAmenidades = async (idNegocio, campos, transaction) => {
    await sequelize.query(
        'DELETE FROM negocio_amenidades WHERE id_negocio = ?',
        { replacements: [idNegocio], transaction }
    );

    for (const idAmenidad of [...new Set(campos.amenidades)]) {
        await sequelize.query(
            'INSERT IGNORE INTO negocio_amenidades (id_negocio, id_amenidad) VALUES (?, ?)',
            { replacements: [idNegocio, idAmenidad], transaction }
        );
    }
};

const agregarDetallesCategoria = async (idNegocio, campos, transaction) => {
    if (campos.categoria === 1) {
        await sequelize.query(
            `INSERT INTO hoteles (id_negocio, precio_por_noche, hora_check_in, hora_check_out, estrellas, abierto_24_horas)
             VALUES (?, ?, ?, ?, ?, ?)`,
            { replacements: [idNegocio, campos.precioNoche, campos.hotel24Horas ? null : campos.checkIn, campos.hotel24Horas ? null : campos.checkOut, campos.estrellas, campos.hotel24Horas ? 1 : 0], transaction }
        );
    } else if (campos.categoria === 2) {
        await sequelize.query(
            `INSERT INTO restaurantes (id_negocio, tipo_comida, horario_apertura, horario_cierre, servicio_domicilio, abierto_24_horas)
             VALUES (?, ?, ?, ?, ?, ?)`,
            { replacements: [idNegocio, campos.tipoComida, campos.abierto24Horas ? null : campos.apertura, campos.abierto24Horas ? null : campos.cierre, campos.domicilio, campos.abierto24Horas ? 1 : 0], transaction }
        );
    } else {
        await sequelize.query(
            `INSERT INTO sitios_turisticos (id_negocio, costo_acceso, dificultad, recomendaciones, abierto_24_horas)
             VALUES (?, ?, ?, ?, ?)`,
            { replacements: [idNegocio, campos.costoAcceso, campos.dificultad, campos.recomendaciones, campos.sitio24Horas ? 1 : 0], transaction }
        );
    }
};

const actualizarDetallesCategoria = async (idNegocio, campos, transaction) => {
    if (campos.categoria === 1) {
        await sequelize.query(
            `UPDATE hoteles SET precio_por_noche = ?, hora_check_in = ?, hora_check_out = ?, estrellas = ?, abierto_24_horas = ?
             WHERE id_negocio = ?`,
            { replacements: [campos.precioNoche, campos.hotel24Horas ? null : campos.checkIn, campos.hotel24Horas ? null : campos.checkOut, campos.estrellas, campos.hotel24Horas ? 1 : 0, idNegocio], transaction }
        );
    } else if (campos.categoria === 2) {
        await sequelize.query(
            `UPDATE restaurantes SET tipo_comida = ?, horario_apertura = ?, horario_cierre = ?, servicio_domicilio = ?, abierto_24_horas = ?
             WHERE id_negocio = ?`,
            { replacements: [campos.tipoComida, campos.abierto24Horas ? null : campos.apertura, campos.abierto24Horas ? null : campos.cierre, campos.domicilio, campos.abierto24Horas ? 1 : 0, idNegocio], transaction }
        );
    } else {
        await sequelize.query(
            `UPDATE sitios_turisticos SET costo_acceso = ?, dificultad = ?, recomendaciones = ?, abierto_24_horas = ?
             WHERE id_negocio = ?`,
            { replacements: [campos.costoAcceso, campos.dificultad, campos.recomendaciones, campos.sitio24Horas ? 1 : 0, idNegocio], transaction }
        );
    }
};

const getMisNegocios = async (req, res) => {
    try {
        const idUsuario = req.query.userId;
        const usuario = await obtenerUsuario(idUsuario);
        if (!usuario) return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
        if (!tieneRol(usuario, 'admin') && !tieneRol(usuario, 'proveedor')) {
            return res.status(403).json({ success: false, error: 'La cuenta no tiene permisos para administrar negocios.' });
        }

        const filtroPropietario = tieneRol(usuario, 'admin')
            ? 'WHERE n.deleted_at IS NULL'
            : 'WHERE n.id_usuario = ? AND n.deleted_at IS NULL';
        const replacements = tieneRol(usuario, 'admin') ? [] : [idUsuario];
        const [negocios] = await sequelize.query(
            `SELECT n.*, c.nombre AS categoria, u.nombre_completo AS dueno, g.ruta_foto AS imagen
             FROM negocios n
             JOIN categorias c ON c.id_categoria = n.id_categoria
             JOIN usuarios u ON u.id_usuario = n.id_usuario
             LEFT JOIN galeria_negocio g ON g.id_negocio = n.id_negocio AND g.es_portada = 1
             ${filtroPropietario}
             ORDER BY n.id_negocio`,
            { replacements }
        );
        res.json({ success: true, data: negocios });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al obtener los negocios.' });
    }
};

const deleteNegocio = async (req, res) => {
    try {
        const idNegocio = req.params.id;
        const { id_usuario: idUsuario } = req.body;
        const usuario = await obtenerUsuario(idUsuario);
        if (!usuario) return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
        if (!esIdValido(idNegocio)) return res.status(400).json({ success: false, error: 'El negocio es obligatorio.' });

        const [negocios] = await sequelize.query(
            'SELECT id_usuario FROM negocios WHERE id_negocio = ?',
            { replacements: [idNegocio] }
        );
        if (!negocios.length) return res.status(404).json({ success: false, error: 'Negocio no encontrado.' });
        if (!tieneRol(usuario, 'admin') && (!tieneRol(usuario, 'proveedor') || String(negocios[0].id_usuario) !== String(idUsuario))) {
            return res.status(403).json({ success: false, error: 'No tienes permiso para eliminar este negocio.' });
        }

        await sequelize.query(
            'UPDATE negocios SET deleted_at = CURRENT_TIMESTAMP WHERE id_negocio = ?',
            { replacements: [idNegocio] }
        );
        res.json({ success: true, mensaje: 'Negocio eliminado correctamente.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al eliminar el negocio.' });
    }
};

const upgradeRole = async (req, res) => {
    try {
        const idUsuario = req.params.userId;
        const usuario = await obtenerUsuario(idUsuario);
        if (!usuario) return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
        if (tieneRol(usuario, 'admin')) {
            return res.status(403).json({ success: false, error: 'La cuenta administradora no puede cambiar de rol.' });
        }
        if (!tieneRol(usuario, 'proveedor')) {
            const [roles] = await sequelize.query(
                'SELECT id_rol FROM roles WHERE nombre = ?',
                { replacements: ['proveedor'] }
            );
            if (!roles.length) {
                return res.status(500).json({ success: false, error: 'El rol proveedor no existe en la base de datos.' });
            }
            await sequelize.query(
                'INSERT IGNORE INTO usuario_roles (id_usuario, id_rol) VALUES (?, ?)',
                { replacements: [idUsuario, roles[0].id_rol] }
            );
        }
        const usuarioActualizado = await obtenerUsuario(idUsuario);
        res.json({
            success: true,
            mensaje: 'La cuenta ahora es de proveedor.',
            usuario: usuarioActualizado
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al actualizar el tipo de cuenta.' });
    }
};

const getNegocio = async (req, res) => {
    try {
        const idNegocio = req.params.id;
        if (!esIdValido(idNegocio)) {
            return res.status(400).json({ success: false, error: 'El id del negocio es obligatorio.' });
        }
        const condicion = /^\d+$/.test(String(idNegocio))
            ? 'n.id_negocio = ?'
            : 'n.slug = ?';
        const [negocios] = await sequelize.query(
            `SELECT n.*, n.nombre_negocio AS nombre, g.ruta_foto AS imagen,
                    h.precio_por_noche, h.hora_check_in, h.hora_check_out, h.estrellas, h.abierto_24_horas AS hotel_24_horas,
                    r.tipo_comida, r.horario_apertura, r.horario_cierre, r.servicio_domicilio, r.abierto_24_horas,
                    s.costo_acceso, s.dificultad, s.recomendaciones, s.abierto_24_horas AS sitio_24_horas, c.nombre AS categoria
             FROM negocios n
             JOIN categorias c ON c.id_categoria = n.id_categoria
             LEFT JOIN galeria_negocio g ON g.id_negocio = n.id_negocio AND g.es_portada = 1
             LEFT JOIN hoteles h ON h.id_negocio = n.id_negocio
             LEFT JOIN restaurantes r ON r.id_negocio = n.id_negocio
             LEFT JOIN sitios_turisticos s ON s.id_negocio = n.id_negocio
              WHERE ${condicion} AND n.deleted_at IS NULL`,
            { replacements: [idNegocio] }
        );
        if (!negocios.length) return res.status(404).json({ success: false, error: 'Negocio no encontrado.' });
        const [amenidadesNegocio] = await sequelize.query(
            `SELECT a.id_amenidad AS id, a.nombre, a.icono
             FROM negocio_amenidades na
             JOIN amenidades a ON a.id_amenidad = na.id_amenidad
             WHERE na.id_negocio = ?
             ORDER BY a.nombre`,
            { replacements: [negocios[0].id_negocio] }
        );
        res.json({
            success: true,
            data: {
                ...negocios[0],
                amenidades: amenidadesNegocio
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al obtener el negocio.' });
    }
};

const addNegocio = async (req, res) => {
    try {
        const { id_usuario: idUsuario } = req.body;
        const usuario = await obtenerUsuario(idUsuario);
        if (!usuario) return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
        if (!tieneRol(usuario, 'admin') && !tieneRol(usuario, 'proveedor')) {
            return res.status(403).json({ success: false, error: 'Solo los proveedores pueden publicar negocios.' });
        }

        const campos = obtenerCamposNegocio(req.body);
        const errorValidacion = validarCamposNegocio(campos);
        if (errorValidacion) return res.status(400).json({ success: false, error: errorValidacion });

        const slug = campos.nombre.normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 35) || 'negocio';
        const slugNegocio = `${slug}-${crypto.randomBytes(4).toString('hex')}`;
        let idNegocio;

        await sequelize.transaction(async (transaction) => {
            await sequelize.query(
                `INSERT INTO negocios
                    (slug, id_usuario, id_categoria, nombre_negocio, descripcion, direccion, ubicacion_lat, ubicacion_lon, estado)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
                {
                    replacements: [slugNegocio, idUsuario, campos.categoria, campos.nombre, campos.descripcion, req.body.direccion || null, campos.latitud, campos.longitud],
                    transaction
                }
            );
            const [negociosInsertados] = await sequelize.query(
                'SELECT id_negocio FROM negocios WHERE slug = ?',
                { replacements: [slugNegocio], transaction }
            );
            idNegocio = negociosInsertados[0]?.id_negocio;
            if (!idNegocio) {
                throw new Error('No se pudo obtener el identificador del negocio creado.');
            }
            await agregarDetallesCategoria(idNegocio, campos, transaction);
            await guardarPortada(idNegocio, campos.imagen, transaction);
            await guardarAmenidades(idNegocio, campos, transaction);
            await sequelize.query(
                'UPDATE negocios SET otras_amenidades = ? WHERE id_negocio = ?',
                { replacements: [campos.otrasAmenidades || null, idNegocio], transaction }
            );
        });

        res.status(201).json({ success: true, mensaje: 'Negocio enviado a revisión correctamente.', id_negocio: idNegocio });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al crear el negocio.' });
    }
};

const updateNegocio = async (req, res) => {
    try {
        const idNegocio = req.params.id;
        const { id_usuario: idUsuario } = req.body;
        const usuario = await obtenerUsuario(idUsuario);
        if (!usuario) return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
        if (!tieneRol(usuario, 'admin') && !tieneRol(usuario, 'proveedor')) {
            return res.status(403).json({ success: false, error: 'No tienes permiso para editar negocios.' });
        }

        const [negocios] = await sequelize.query(
            'SELECT id_usuario, id_categoria FROM negocios WHERE id_negocio = ?',
            { replacements: [idNegocio] }
        );
        if (!negocios.length) return res.status(404).json({ success: false, error: 'Negocio no encontrado.' });
        if (!tieneRol(usuario, 'admin') && String(negocios[0].id_usuario) !== String(idUsuario)) {
            return res.status(403).json({ success: false, error: 'No tienes permiso para editar este negocio.' });
        }

        const campos = obtenerCamposNegocio({ ...req.body, id_categoria: negocios[0].id_categoria });
        const errorValidacion = validarCamposNegocio(campos);
        if (errorValidacion) return res.status(400).json({ success: false, error: errorValidacion });

        await sequelize.transaction(async (transaction) => {
            await sequelize.query(
                `UPDATE negocios
                 SET nombre_negocio = ?, descripcion = ?, ubicacion_lat = ?, ubicacion_lon = ?,
                     estado = 'pendiente', razon_rechazo = NULL, aprobado_por = NULL, fecha_aprobacion = NULL
                 WHERE id_negocio = ?`,
                {
                    replacements: [campos.nombre, campos.descripcion, campos.latitud, campos.longitud, idNegocio],
                    transaction
                }
            );
            await actualizarDetallesCategoria(idNegocio, campos, transaction);
            await guardarPortada(idNegocio, campos.imagen, transaction);
            await guardarAmenidades(idNegocio, campos, transaction);
            await sequelize.query(
                'UPDATE negocios SET otras_amenidades = ? WHERE id_negocio = ?',
                { replacements: [campos.otrasAmenidades || null, idNegocio], transaction }
            );
        });

        res.json({ success: true, mensaje: 'Cambios guardados y enviados a revisión.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al actualizar el negocio.' });
    }
};

const getPendientes = async (req, res) => {
    try {
        const usuario = await obtenerUsuario(req.query.adminId);
        if (!tieneRol(usuario, 'admin')) {
            return res.status(403).json({ success: false, error: 'Acceso exclusivo para administradores.' });
        }
        const [negocios] = await sequelize.query(
            `SELECT n.id_negocio, n.nombre_negocio, n.descripcion, c.nombre AS categoria,
                    u.nombre_completo AS subido_por, u.correo AS correo_proveedor, g.ruta_foto AS imagen
             FROM negocios n
             JOIN categorias c ON c.id_categoria = n.id_categoria
             JOIN usuarios u ON u.id_usuario = n.id_usuario
             LEFT JOIN galeria_negocio g ON g.id_negocio = n.id_negocio AND g.es_portada = 1
             WHERE n.estado = 'pendiente' AND n.deleted_at IS NULL
             ORDER BY n.id_negocio`
        );
        res.json(negocios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al obtener los negocios pendientes.' });
    }
};

const procesarNegocio = async (req, res) => {
    try {
        const idNegocio = req.params.id;
        const { accion, id_admin: idAdmin, razon } = req.body;
        const usuario = await obtenerUsuario(idAdmin);
        if (!tieneRol(usuario, 'admin')) {
            return res.status(403).json({ success: false, error: 'Acceso exclusivo para administradores.' });
        }
        if (!esIdValido(idNegocio)) {
            return res.status(400).json({ success: false, error: 'El id del negocio es obligatorio.' });
        }
        if (!['aprobado', 'rechazado'].includes(accion)) {
            return res.status(400).json({ success: false, error: 'La acción debe ser aprobar o rechazar.' });
        }
        if (accion === 'rechazado' && (!razon || !String(razon).trim())) {
            return res.status(400).json({ success: false, error: 'Escribe una razón para rechazar el negocio.' });
        }

        const [resultado] = await sequelize.query(
            `UPDATE negocios
             SET estado = ?, razon_rechazo = ?, aprobado_por = ?, fecha_aprobacion = CURRENT_TIMESTAMP
             WHERE id_negocio = ? AND estado = 'pendiente'`,
            { replacements: [accion, accion === 'rechazado' ? String(razon).trim() : null, idAdmin, idNegocio] }
        );
        if (!resultado.affectedRows) {
            return res.status(404).json({ success: false, error: 'No se encontró una solicitud pendiente con ese identificador.' });
        }
        res.json({ success: true, mensaje: accion === 'aprobado' ? 'Negocio aprobado correctamente.' : 'Negocio rechazado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error al procesar el negocio.' });
    }
};

module.exports = {
    getAmenidades,
    getMisNegocios,
    deleteNegocio,
    upgradeRole,
    getNegocio,
    addNegocio,
    updateNegocio,
    getPendientes,
    procesarNegocio
};
