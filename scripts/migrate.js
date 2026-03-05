require("dotenv").config();
const pool = require("../src/db/pool");

async function migrate() {
  try {
    console.log("Running migrations...");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS campaigns (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'draft'
          CHECK (status IN ('draft', 'running', 'paused', 'finished')),
        rate_limit_per_minute INTEGER NOT NULL
          CHECK (rate_limit_per_minute > 0),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL UNIQUE
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS campaign_contacts (
        id SERIAL PRIMARY KEY,
        campaign_id INTEGER NOT NULL
          REFERENCES campaigns(id) ON DELETE CASCADE,
        contact_id INTEGER NOT NULL
          REFERENCES contacts(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending', 'sent', 'failed')),
        last_error VARCHAR(255),
        sent_at TIMESTAMPTZ,
        UNIQUE (campaign_id, contact_id)
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_campaign_contacts_campaign_status
      ON campaign_contacts (campaign_id, status);
    `);

    console.log(" Migration completed successfully");
  } catch (err) {
    console.error(" Migration failed:", err);
  } finally {
    await pool.end();
    process.exit();
  }
}

migrate();
