const pool = require("../db/pool");
const logger = require("../utils/logger");

const ERRORS = [
  "Carrier rejected",
  "Number not in service",
  "Timeout waiting for delivery",
  "Invalid phone number",
  "Destination unreachable",
];

const processCampaigns = async () => {
  try {
    const { rows: campaigns } = await pool.query(
      `SELECT id, rate_limit_per_minute
       FROM campaigns
       WHERE status = 'running'`,
    );

    if (campaigns.length === 0) return;

    // mira cada campaña activa una por una
    for (const campaign of campaigns) {
      await processCampaign(campaign);
    }
  } catch (err) {
    logger.error(`Error en el worker: ${err.message}`);
  }
};

const processCampaign = async (campaign) => {
  try {
    // verifica cuantos contactos se procesaron en el ultimo minuto
    const { rows: windowRows } = await pool.query(
      `SELECT COUNT(*) AS processed
       FROM campaign_contacts
       WHERE campaign_id = $1
         AND status IN ('sent', 'failed')
         AND sent_at >= NOW() - INTERVAL '1 minute'`,
      [campaign.id],
    );

    const processedThisMinute = parseInt(windowRows[0].processed);
    // calcula cuantos contactos mas se pueden procesar en este minuto
    const available = campaign.rate_limit_per_minute - processedThisMinute;

    if (available <= 0) return;

    // trae los contactos pendientes respetando el límite disponible
    const { rows: contacts } = await pool.query(
      `SELECT id
       FROM campaign_contacts
       WHERE campaign_id = $1
         AND status = 'pending'
       ORDER BY id
       LIMIT $2`,
      [campaign.id, available],
    );

    if (contacts.length === 0) {
      await pool.query(
        `UPDATE campaigns SET status = 'finished'
         WHERE id = $1`,
        [campaign.id],
      );
      logger.info(`Campaña #${campaign.id} finalizada`);
      return;
    }

    // simula el envío de mensajes con 90% de exito y 10% de fallo
    for (const contact of contacts) {
      const isSent = Math.random() < 0.9;

      if (isSent) {
        await pool.query(
          `UPDATE campaign_contacts
           SET status = 'sent',
               sent_at = NOW(),
               last_error = NULL
           WHERE id = $1`,
          [contact.id],
        );
      } else {
        const error = ERRORS[Math.floor(Math.random() * ERRORS.length)];
        await pool.query(
          `UPDATE campaign_contacts
           SET status = 'failed',
               sent_at = NOW(),
               last_error = $2
           WHERE id = $1`,
          [contact.id, error],
        );
      }
    }

    logger.info(
      `Campaña #${campaign.id}: procesados ${contacts.length} contactos`,
    );
  } catch (err) {
    logger.error(`Error procesando campaña #${campaign.id}: ${err.message}`);
  }
};

module.exports = { processCampaigns };
