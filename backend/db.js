const mysql = require('mysql2');
// DON'T require dotenv here - it's already loaded in server.js

// Create a connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'gedatabase123',
    database: process.env.DB_NAME || 'Library_System',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test the connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to the database:', err.message);
        return;
    }
    console.log('Successfully connected to MySQL database');
    connection.release();
});

// Export promise-based pool for async/await
const promisePool = pool.promise();

module.exports = promisePool;