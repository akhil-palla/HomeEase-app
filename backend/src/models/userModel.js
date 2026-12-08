import pool from "../config/db.js";

// Find user by email
export const findUserByEmail = async (email) => {
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );

    return result.rows[0];
};

// Find user by phone number
export const findUserByPhone = async (phone) => {
    const result = await pool.query(
        "SELECT user_id FROM users WHERE phone = $1",
        [phone]
    );

    return result.rows[0];
};

// Create new user
export const createUser = async (userData) => {
    const {
        full_name,
        email,
        phone,
        password_hash,
        role
    } = userData;

    const result = await pool.query(
        `INSERT INTO users
        (full_name, email, phone, password_hash, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING user_id, full_name, email, phone, role,
                  city, avatar_url, is_active, created_at`,
        [full_name, email, phone, password_hash, role]
    );

    return result.rows[0];
};

// Find user by ID
export const findUserById = async (userId) => {
    const result = await pool.query(
        `SELECT user_id, full_name, email, phone, role,
                city, avatar_url, is_active, created_at
         FROM users
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
};
