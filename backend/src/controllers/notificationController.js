import ApiError from "../utils/ApiError.js";
import {
    findNotificationsByUser,
    countUnread,
    markAsRead,
    markAllAsRead
} from "../models/notificationModel.js";

// GET /api/notifications?unread=true&limit=20
export const getMyNotifications = async (req, res) => {
    const unreadOnly = req.query.unread === "true";
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const [notifications, unread_count] = await Promise.all([
        findNotificationsByUser(req.user.user_id, { unreadOnly, limit }),
        countUnread(req.user.user_id)
    ]);

    res.status(200).json({ success: true, unread_count, count: notifications.length, notifications });
};

// GET /api/notifications/unread-count   (for the bell icon badge)
export const getUnreadCount = async (req, res) => {
    const unread_count = await countUnread(req.user.user_id);
    res.status(200).json({ success: true, unread_count });
};

// PATCH /api/notifications/:id/read
export const readNotification = async (req, res) => {
    const notification = await markAsRead(req.params.id, req.user.user_id);
    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }
    res.status(200).json({ success: true, notification });
};

// PATCH /api/notifications/read-all
export const readAllNotifications = async (req, res) => {
    const updated = await markAllAsRead(req.user.user_id);
    res.status(200).json({ success: true, message: `${updated} notification(s) marked as read` });
};
