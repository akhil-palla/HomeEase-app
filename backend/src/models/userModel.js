import pool from "../config/db.js";

// Columns that are safe to send to the frontend (never password_hash)
const PUBLIC_COLUMNS = `
  user_id, full_name, email, phone, role, city, avatar_url, is_active, created_at
`;

// Used by login: needs password_hash to compare the password
export const findUserByEmail = async (email) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0];
};

// Used by register: checks for duplicates before inserting
export const findUserByEmailOrPhone = async (email, phone) => {
  const result = await pool.query(
    "SELECT user_id, email, phone FROM users WHERE email = $1 OR phone = $2",
    [email, phone]
  );
  return result.rows[0];
};

// Used by the protect middleware and the profile route
export const findUserById = async (userId) => {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE user_id = $1`,
    [userId]
  );
  return result.rows[0];
};

// Used by register: password must already be hashed by the controller
export const createUser = async ({ fullName, email, phone, passwordHash, role, city, avatarUrl }) => {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role, city, avatar_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, phone, passwordHash, role, city ?? null, avatarUrl ?? null]
  );
  return result.rows[0];
};
