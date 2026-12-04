const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'pivot_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '1234',
    {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false
});

module.exports = sequelize;