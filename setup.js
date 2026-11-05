const pool = require('./db');

async function setup(){
    await pool.query(`
        CREATE TABLE IF NOT EXISTS expenses (
            id SERIAL PRIMARY KEY,
            title Text NOT NULL,
            amount NUMERIC NOT NULL
        )
    `);
    console.log('Table ready');
    await pool.end();
}

setup().catch((err) => {
    console.log('failed',err.message);
    pool.end();
});