const express = require("express");

const campaignRoutes = require("./src/routes/campaign.routes");
const errorHandler = require("./src/middlewares/errorHandler");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/campaigns", campaignRoutes);

app.get("/health", (req, res) => {
  res.send({ status: "ok" });
});

app.use(errorHandler);

module.exports = app;
