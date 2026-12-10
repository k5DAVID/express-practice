require('dotenv').config();
const { Pool, types } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
types.setTypeParser(1082, (val) => val);

module.exports = pool;