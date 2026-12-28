// Creates a demo user with sample readings. Safe to run again: only the demo user is replaced.
const bcrypt = require('bcrypt');
const env = require('../src/config/env');
const pool = require('../src/config/db');
const SLOTS = require('../src/utils/slots');
const { today, previousMonth } = require('../src/utils/dates');

const DEMO = { name: 'Demo User', email: 'demo@sweety.test', password: 'Demo@1234' };
const BASE = [95, 145, 155, 165]; // typical value for each slot

(async () => {
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query('DELETE FROM users WHERE email = $1', [DEMO.email]);
    const hash = await bcrypt.hash(DEMO.password, env.bcryptRounds);
    const { rows } = await client.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
      [DEMO.name, DEMO.email, hash],
    );

    const end = today(env.timezone);
    const day = new Date(`${previousMonth(end).from}T00:00:00Z`);
    let count = 0;
    for (let n = 0; day.toISOString().slice(0, 10) <= end; n += 1) {
      const date = day.toISOString().slice(0, 10);
      // Leave two slots free today so that adding a reading can be tried
      const slots = date === end ? SLOTS.slice(0, 2) : SLOTS;
      for (const [i, slot] of slots.entries()) {
        await client.query(
          'INSERT INTO glucose_readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
          [rows[0].id, date, slot, BASE[i] + ((n * 7 + i * 3) % 31) - 15],
        );
        count += 1;
      }
      day.setUTCDate(day.getUTCDate() + 1);
    }

    await client.query('COMMIT');
    console.log(`Seeded ${count} readings. Log in with ${DEMO.email} / ${DEMO.password}`);
  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
})();
