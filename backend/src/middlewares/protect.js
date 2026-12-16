import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. No token provided"
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    const result = await pool.query(
        `SELECT user_id, full_name, email, role
         FROM users WHERE user_id = $1`,
        [decoded.user_id]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({
            message: "User not found"
        });
    }

    req.user = result.rows[0];

    next();
};