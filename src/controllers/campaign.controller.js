const campaignService = require("../services/campaign.service");

const createCampaign = async (req, res, next) => {
  try {
    const { name, rate_limit_per_minute } = req.body;
    const campaign = await campaignService.createCampaign(
      name,
      rate_limit_per_minute,
    );
    return res.status(201).json(campaign);
  } catch (err) {
    next(err);
  }
};

const addContacts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { contacts } = req.body;

    const campaign = await campaignService.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaña no encontrada" });
    }

    await campaignService.addContacts(id, contacts);
    return res
      .status(201)
      .json({ message: "Contactos agregados correctamente" });
  } catch (err) {
    next(err);
  }
};

const startCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campaign = await campaignService.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaña no encontrada" });
    }
    if (campaign.status !== "draft") {
      return res
        .status(400)
        .json({ error: "Solo se puede iniciar una campaña en estado draft" });
    }

    const updated = await campaignService.updateCampaignStatus(id, "running");
    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

const pauseCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campaign = await campaignService.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaña no encontrada" });
    }
    if (campaign.status !== "running") {
      return res
        .status(400)
        .json({ error: "Solo se puede pausar una campaña en estado running" });
    }

    const updated = await campaignService.updateCampaignStatus(id, "paused");
    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

const resumeCampaign = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campaign = await campaignService.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaña no encontrada" });
    }
    if (campaign.status !== "paused") {
      return res
        .status(400)
        .json({ error: "Solo se puede reanudar una campaña en estado paused" });
    }

    const updated = await campaignService.updateCampaignStatus(id, "running");
    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

const getCampaignProgress = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campaign = await campaignService.findCampaignById(id);
    if (!campaign) {
      return res.status(404).json({ error: "Campaña no encontrada" });
    }

    const progress = await campaignService.getCampaignProgress(id);
    return res.status(200).json({
      campaign_id: parseInt(id),
      name: campaign.name,
      status: campaign.status,
      ...progress,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createCampaign,
  addContacts,
  startCampaign,
  pauseCampaign,
  resumeCampaign,
  getCampaignProgress,
};
