import pool from "../config/db.js";

// Save a notification for one user.
// Other modules call notify() after something happens (booking accepted,
// payment done, ...). A failed notification must never break the main
// action, so errors are logged and swallowed here.
export const notify = async (userId, title, message, type = null, relatedId = null) => {
    try {
        await pool.query(
            `INSERT INTO notifications (user_id, title, message, notification_type, related_id)
             VALUES ($1, $2, $3, $4, $5)`,
            [userId, title, message, type, relatedId]
        );
    } catch (error) {
        console.error("Could not save notification:", error.message);
    }
};

// Newest first; optionally only unread ones
export const findNotificationsByUser = async (userId, { unreadOnly = false, limit = 50 } = {}) => {
    const result = await pool.query(
        `SELECT * FROM notifications
         WHERE user_id = $1
           AND ($2::boolean = false OR is_read = false)
         ORDER BY created_at DESC, notification_id DESC
         LIMIT $3`,
        [userId, unreadOnly, limit]
    );
    return result.rows;
};

export const countUnread = async (userId) => {
    const result = await pool.query(
        `SELECT COUNT(*)::int AS unread FROM notifications WHERE user_id = $1 AND is_read = false`,
        [userId]
    );
    return result.rows[0].unread;
};

export const markAsRead = async (notificationId, userId) => {
    const result = await pool.query(
        `UPDATE notifications
         SET is_read = true, read_at = COALESCE(read_at, now())
         WHERE notification_id = $1 AND user_id = $2
         RETURNING *`,
        [notificationId, userId]
    );
    return result.rows[0];
};

export const markAllAsRead = async (userId) => {
    const result = await pool.query(
        `UPDATE notifications
         SET is_read = true, read_at = now()
         WHERE user_id = $1 AND is_read = false`,
        [userId]
    );
    return result.rowCount;
};
