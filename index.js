require("dotenv").config();
const app = require("./app");
const logger = require("./src/utils/logger");
const { processCampaigns } = require("./src/job/campaign.job");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  setInterval(processCampaigns, process.env.PROCESSOR_INTERVAL_MS || 5000);
});
