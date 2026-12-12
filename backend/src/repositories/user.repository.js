const { pool } = require("../config/database");

async function findByEmail(email) {
  const result = await pool.query(
    `SELECT id, email, password_hash, role, is_active, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );
  return result.rows[0] || null;
}

async function findPublicById(id) {
  const result = await pool.query(
    `SELECT id, email, role, created_at, updated_at
     FROM users
     WHERE id = $1 AND is_active = TRUE`,
    [id]
  );
  return result.rows[0] || null;
}

async function create({ email, passwordHash, role }) {
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, $3)
     RETURNING id, email, role, created_at, updated_at`,
    [email, passwordHash, role]
  );
  return result.rows[0];
}

module.exports = { findByEmail, findPublicById, create };
