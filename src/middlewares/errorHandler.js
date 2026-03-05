const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  logger.error(`Internal Server Error : ${err.message}`);

  return res.status(500).json({
    error: "Internal Server Error",
  });
};

module.exports = errorHandler;
