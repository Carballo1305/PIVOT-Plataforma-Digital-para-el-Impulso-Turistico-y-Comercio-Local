const sequelize = require('../config/db');

const PRIORIDAD_ROLES = {
    turista: 1,
    proveedor: 2,
    admin: 3
};

const obtenerRolesUsuario = async (idUsuario) => {
    if (idUsuario === undefined || idUsuario === null || String(idUsuario).trim() === '') {
        return [];
    }

    const [roles] = await sequelize.query(
        `SELECT r.nombre
         FROM usuario_roles ur
         JOIN roles r ON r.id_rol = ur.id_rol
         JOIN usuarios u ON u.id_usuario = ur.id_usuario
         WHERE ur.id_usuario = ? AND u.deleted_at IS NULL`,
        { replacements: [idUsuario] }
    );

    return roles.map(({ nombre }) => nombre);
};

const obtenerUsuarioConRoles = async (idUsuario) => {
    if (idUsuario === undefined || idUsuario === null || String(idUsuario).trim() === '') {
        return null;
    }

    const [usuarios] = await sequelize.query(
        'SELECT id_usuario, nombre_completo, correo, foto_perfil FROM usuarios WHERE id_usuario = ? AND deleted_at IS NULL',
        { replacements: [idUsuario] }
    );
    if (!usuarios.length) return null;

    const roles = await obtenerRolesUsuario(idUsuario);
    roles.sort((a, b) => (PRIORIDAD_ROLES[b] || 0) - (PRIORIDAD_ROLES[a] || 0));

    return {
        ...usuarios[0],
        roles,
        rol: roles[0] || 'turista'
    };
};

const tieneRol = (usuario, rol) =>
    Boolean(usuario && (usuario.rol === rol || (Array.isArray(usuario.roles) && usuario.roles.includes(rol))));

module.exports = {
    obtenerRolesUsuario,
    obtenerUsuarioConRoles,
    tieneRol
};
