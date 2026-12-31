const mysql = require('mysql2');
if (!process.env.DB_USER || !process.env.DB_NAME) {
    throw new Error('Configure DB_USER and DB_NAME in your environment.');
}
const dbConnection = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME
}).promise();
module.exports = dbConnection;
