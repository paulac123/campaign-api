require("dotenv").config();
const { Pool } = require("pg");
const logger = require("../utils/logger");

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

pool.on("error", (err) => {
  logger.error("Error inesperado en cliente PostgreSQL:", err.message);
  process.exit(-1);
});

module.exports = pool;
