const express = require("express");
const router = express.Router();
const campaignController = require("../controllers/campaign.controller");
const validate = require("../middlewares/validate.middleware");
const {
  createCampaignSchema,
  addContactsSchema,
} = require("../schemas/campaign.schema");

router.post(
  "/",
  validate(createCampaignSchema),
  campaignController.createCampaign,
);

router.post(
  "/:id/contacts",
  validate(addContactsSchema),
  campaignController.addContacts,
);

// estados de la campaña: start, pause, resume, progress

router.post("/:id/start", campaignController.startCampaign);

router.post("/:id/pause", campaignController.pauseCampaign);

router.post("/:id/resume", campaignController.resumeCampaign);

router.get("/:id/progress", campaignController.getCampaignProgress);

module.exports = router;
