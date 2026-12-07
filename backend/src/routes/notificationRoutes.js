import express from "express";
import { param, query } from "express-validator";
import {
    getMyNotifications,
    getUnreadCount,
    readNotification,
    readAllNotifications
} from "../controllers/notificationController.js";
import { protect } from "../middlewares/protect.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();

// Every logged-in user (customer, provider, admin) has notifications
router.use(protect);

router.get(
    "/",
    [
        query("unread").optional().isIn(["true", "false"]).withMessage("unread must be true or false"),
        query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be 1-100")
    ],
    validate,
    getMyNotifications
);
router.get("/unread-count", getUnreadCount);
router.patch("/read-all", readAllNotifications);
router.patch(
    "/:id/read",
    [param("id").isInt({ min: 1 }).withMessage("Notification id must be a positive number").toInt()],
    validate,
    readNotification
);

export default router;
