const pool = require('../config/db');
const SLOTS = require('../utils/slots');

const COLUMNS = 'id, reading_date AS date, slot, value';

exports.list = async (userId, { from = null, to = null } = {}) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM glucose_readings
     WHERE user_id = $1
       AND ($2::date IS NULL OR reading_date >= $2::date)
       AND ($3::date IS NULL OR reading_date <= $3::date)
     ORDER BY reading_date DESC, array_position($4::text[], slot::text)`,
    [userId, from, to, SLOTS],
  );
  return rows;
};

exports.findById = async (userId, id) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM glucose_readings WHERE id = $1 AND user_id = $2`, [id, userId],
  );
  return rows[0];
};

exports.create = async (userId, { date, slot, value }) => {
  const { rows } = await pool.query(
    `INSERT INTO glucose_readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
  );
  return rows[0];
};

exports.update = async (userId, id, { date, slot, value }) => {
  const { rows } = await pool.query(
    `UPDATE glucose_readings
     SET reading_date = $3, slot = $4, value = $5, updated_at = NOW()
     WHERE id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
    [id, userId, date, slot, value],
  );
  return rows[0];
};

exports.remove = async (userId, id) => {
  const { rowCount } = await pool.query(
    'DELETE FROM glucose_readings WHERE id = $1 AND user_id = $2', [id, userId],
  );
  return rowCount > 0;
};

exports.summary = async (userId, { from, to }) => {
  const { rows } = await pool.query(
    `SELECT MAX(value) AS highest, MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float8 AS average, COUNT(*)::int AS count
     FROM glucose_readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to],
  );
  return rows[0];
};
