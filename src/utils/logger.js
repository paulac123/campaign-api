const winston = require("winston");
const path = require("path");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `${timestamp} [${level.toUpperCase()}]: ${message}`;
    }),
  ),
  transports: [
    // muestra en consola
    new winston.transports.Console(),

    // guarda solo errores
    new winston.transports.File({
      filename: path.join("logs", "error.log"),
      level: "error",
    }),

    // guarda todo
    new winston.transports.File({
      filename: path.join("logs", "combined.log"),
    }),
  ],
});

module.exports = logger;
