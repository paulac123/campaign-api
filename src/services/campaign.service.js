const pool = require("../db/pool");

const createCampaign = async (name, rate_limit_per_minute) => {
  try {
    const result = await pool.query(
      `INSERT INTO campaigns (name, rate_limit_per_minute)
       VALUES ($1, $2)
       RETURNING *`,
      [name, rate_limit_per_minute],
    );
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

const addContacts = async (campaignId, contacts) => {
  try {
    for (const contact of contacts) {
      const contactResult = await pool.query(
        `INSERT INTO contacts (name, phone)
         VALUES ($1, $2)
         ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [contact.name, contact.phone],
      );

      const contactId = contactResult.rows[0].id;

      await pool.query(
        `INSERT INTO campaign_contacts (campaign_id, contact_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [campaignId, contactId],
      );
    }
  } catch (err) {
    throw err;
  }
};

const findCampaignById = async (id) => {
  try {
    const result = await pool.query(`SELECT * FROM campaigns WHERE id = $1`, [
      id,
    ]);
    return result.rows[0] || null;
  } catch (err) {
    throw err;
  }
};

const updateCampaignStatus = async (id, status) => {
  try {
    const result = await pool.query(
      `UPDATE campaigns SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id],
    );
    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

const getCampaignProgress = async (id) => {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*)                                      AS total,
         COUNT(*) FILTER (WHERE status = 'pending')   AS pending,
         COUNT(*) FILTER (WHERE status = 'sent')      AS sent,
         COUNT(*) FILTER (WHERE status = 'failed')    AS failed
       FROM campaign_contacts
       WHERE campaign_id = $1`,
      [id],
    );

    const { total, pending, sent, failed } = result.rows[0];
    const totalInt = parseInt(total);
    const sentInt = parseInt(sent);
    const failedInt = parseInt(failed);
    const pendingInt = parseInt(pending);

    const percentage =
      totalInt > 0 ? Math.round(((sentInt + failedInt) / totalInt) * 100) : 0;

    return {
      total: totalInt,
      pending: pendingInt,
      sent: sentInt,
      failed: failedInt,
      percentage,
    };
  } catch (err) {
    throw err;
  }
};

module.exports = {
  createCampaign,
  addContacts,
  findCampaignById,
  updateCampaignStatus,
  getCampaignProgress,
};
