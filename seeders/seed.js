require("dotenv").config();
const pool = require("../src/db/pool");

async function seed() {
  try {
    console.log("Running seed...");

    await pool.query(`
      TRUNCATE campaign_contacts, contacts, campaigns 
      RESTART IDENTITY CASCADE
    `);

    // definir campañas
    const campaigns = [
      {
        name: "Viajes_parejas",
        status: "running",
        rate: 10,
        totalContacts: 60,
      },
      {
        name: "Viajes_familia",
        status: "paused",
        rate: 15,
        totalContacts: 115,
      },
      { name: "Viajes_grados", status: "draft", rate: 22, totalContacts: 180 },
    ];

    // crear campañas y contactos
    for (const campaign of campaigns) {
      const campaignResult = await pool.query(
        `INSERT INTO campaigns (name, status, rate_limit_per_minute)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [campaign.name, campaign.status, campaign.rate],
      );

      const campaignId = campaignResult.rows[0].id;

      for (let i = 1; i <= campaign.totalContacts; i++) {
        const name = campaign.name + " Contact " + i;
        const phone = "+57300" + campaignId + String(i).padStart(5, "0");

        const contactResult = await pool.query(
          `INSERT INTO contacts (name, phone)
           VALUES ($1, $2)
           RETURNING id`,
          [name, phone],
        );

        const contactId = contactResult.rows[0].id;

        let status = "pending";
        let lastError = null;
        let sentAt = null;

        if (i % 5 === 0) {
          status = "failed";
          lastError = "carrier rejected";
          sentAt = new Date();
        } else if (i % 3 === 0) {
          status = "sent";
          sentAt = new Date();
        }

        await pool.query(
          `INSERT INTO campaign_contacts
           (campaign_id, contact_id, status, last_error, sent_at)
           VALUES ($1, $2, $3, $4, $5)`,
          [campaignId, contactId, status, lastError, sentAt],
        );
      }
    }

    console.log(" Seed completed successfully");
  } catch (error) {
    console.error(" Seed failed:", error.message);
  } finally {
    await pool.end();
    process.exit();
  }
}

seed();
