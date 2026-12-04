const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const sequelize = require('../config/db');
const { obtenerRolesUsuario } = require('../utils/roles');

const usuarioPublico = async (usuario) => {
    const datos = usuario.toJSON();
    delete datos.password_hash;
    delete datos.deleted_at;
    const roles = await obtenerRolesUsuario(datos.id_usuario);
    roles.sort((a, b) => {
        const prioridad = { turista: 1, proveedor: 2, admin: 3 };
        return (prioridad[b] || 0) - (prioridad[a] || 0);
    });
    return {
        ...datos,
        roles,
        rol: roles[0] || 'turista'
    };
};

// ACTUALIZACION DE PERFIL
const actualizarPerfil = async (req, res) => {
    try {
        const { nombre, correo, fotoPerfil, password } = req.body;
        const id_usuario = req.params.id;
        if (!id_usuario || !nombre || !correo) {
            return res.status(400).json({ success: false, error: 'Nombre, correo e id de usuario son obligatorios.' });
        }

        const usuario = await Usuario.findByPk(id_usuario);
        if (!usuario) {
            return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }

        const correoEnUso = await Usuario.findOne({ where: { correo } });
        if (correoEnUso && correoEnUso.id_usuario !== usuario.id_usuario) {
            return res.status(409).json({ success: false, error: 'Ese correo ya está en uso.' });
        }

        usuario.nombre_completo = nombre;
        usuario.correo = correo;
        usuario.foto_perfil = fotoPerfil || 'default.jpg';

        // Se hashea la contraseña antes de guardar 
        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            usuario.password_hash = await bcrypt.hash(password, salt);
        }

        await usuario.save();

        res.json({
            success: true,
            mensaje: 'Perfil actualizado correctamente',
            usuario: await usuarioPublico(usuario)
        });

    } catch (error) {
        console.error(error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ success: false, error: 'Ese correo ya está en uso.' });
        }
        res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
};

// FUNCION DE LOGIN
const login = async (req, res) => {
    try {
        const { correo, password } = req.body;
        if (!correo || !password) {
            return res.status(400).json({ success: false, error: 'Correo y contraseña son obligatorios.' });
        }

        // VERIFICACION DE USUARIO POR CORREO
        const usuario = await Usuario.findOne({
            where: {
                correo,
                deleted_at: null
            }
        });

        if (!usuario) {
            return res.status(401).json({ success: false, error: 'El correo no está registrado.' });
        }

        // Confirmacion de contraseña
        const passwordValida = await bcrypt.compare(password, usuario.password_hash);
        if (!passwordValida) {
            return res.status(401).json({ success: false, error: 'Contraseña incorrecta.' });
        }

        res.json({
            success: true,
            mensaje: `¡Bienvenido de vuelta, ${usuario.nombre_completo}!`,
            usuario: await usuarioPublico(usuario)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Error interno del servidor en el login.' });
    }
};

// FUNCION DE REGISTRO
const registro = async (req, res) => {
    try {
        const { nombre, correo, password } = req.body;
        if (!nombre || !correo || !password) {
            return res.status(400).json({ success: false, error: 'Nombre, correo y contraseña son obligatorios.' });
        }

        // Comprobacion de correo ya utilizado
        const existeUsuario = await Usuario.findOne({ where: { correo: correo } });
        if (existeUsuario) {
            return res.status(400).json({ success: false, error: 'Ese correo ya está en uso. ¡Intenta con otro!' });
        }

        // HASHEAMOS LA CONTRASEÑA ANTES DE CREAR EL REGISTRO
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptada = await bcrypt.hash(password, salt);

        await sequelize.transaction(async (transaction) => {
            const usuario = await Usuario.create({
                nombre_completo: nombre,
                correo,
                password_hash: passwordEncriptada
            }, { transaction });

            const [roles] = await sequelize.query(
                'SELECT id_rol FROM roles WHERE nombre = ?',
                { replacements: ['turista'], transaction }
            );
            if (!roles.length) {
                throw new Error('No existe el rol turista.');
            }

            await sequelize.query(
                'INSERT INTO usuario_roles (id_usuario, id_rol) VALUES (?, ?)',
                { replacements: [usuario.id_usuario, roles[0].id_rol], transaction }
            );
        });

        res.json({
            success: true,
            mensaje: '¡Registro exitoso!'
        });

    } catch (error) {
        console.error(error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ success: false, error: 'Ese correo ya está en uso.' });
        }
        res.status(500).json({ success: false, error: 'Hubo un error al crear la cuenta.' });
    }
};

// EXPORTACION DE FUNCIONES
module.exports = {
    actualizarPerfil,
    login,
    registro
};