import express from "express";
import { body, param, query } from "express-validator";
import {
    payForBooking,
    getMyPayments,
    getAllPayments,
    refund,
    PAYMENT_METHODS
} from "../controllers/paymentController.js";
import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();
const PAYMENT_STATUSES = ["Pending", "Successful", "Failed", "Refunded"];

router.use(protect);

// ---------------- CUSTOMER ----------------
router.post(
    "/",
    authorize(ROLES.CUSTOMER),
    [
        body("booking_id")
            .isInt({ min: 1 })
            .withMessage("booking_id is required")
            .toInt(),
        body("payment_method")
            .isIn(PAYMENT_METHODS)
            .withMessage(`payment_method must be one of: ${PAYMENT_METHODS.join(", ")}`)
    ],
    validate,
    payForBooking
);
router.get("/my", authorize(ROLES.CUSTOMER), getMyPayments);

// ---------------- ADMIN ----------------
router.get(
    "/",
    authorize(ROLES.ADMIN),
    [
        query("status").optional().isIn(PAYMENT_STATUSES)
            .withMessage(`status must be one of: ${PAYMENT_STATUSES.join(", ")}`),
        query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
        query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be 1-100")
    ],
    validate,
    getAllPayments
);
router.patch(
    "/:id/refund",
    authorize(ROLES.ADMIN),
    [param("id").isInt({ min: 1 }).withMessage("Payment id must be a positive number").toInt()],
    validate,
    refund
);

export default router;
