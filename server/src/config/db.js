const { Pool, types } = require('pg');
const env = require('./env');

// Return DATE columns as 'YYYY-MM-DD' strings to avoid timezone shifts
types.setTypeParser(1082, (value) => value);

const pool = new Pool({ connectionString: env.databaseUrl });
pool.on('error', (err) => console.error('Unexpected PostgreSQL error:', err.message));

module.exports = pool;
