require('dotenv').config();
const { Pool, types } = require('pg');

types.setTypeParser(1082, v => v); // keeps dates as YYYY-MM-DD

// online: uses DATABASE_URL. On your laptop: uses the DB_ values in .env
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

module.exports = pool;