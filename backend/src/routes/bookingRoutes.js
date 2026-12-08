import express from "express";
import { body, param, query } from "express-validator";
import {
    createNewBooking,
    getMyBookings,
    cancelBooking,
    getBookingById,
    getOpenBookings,
    getAssignedBookings,
    acceptBooking,
    rejectBooking,
    updateBookingStatus,
    STATUS
} from "../controllers/bookingController.js";
import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Same one-hour slots the frontend shows (no 13:00 slot: lunch break)
const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

const bookingIdParam = param("id")
    .isInt({ min: 1 })
    .withMessage("Booking id must be a positive number")
    .toInt();

const statusQuery = query("status")
    .optional()
    .isIn(Object.values(STATUS))
    .withMessage(`Status must be one of: ${Object.values(STATUS).join(", ")}`);

// Every booking route needs a logged-in user
router.use(protect);

// ---------------- CUSTOMER ----------------

// Create a booking
router.post(
    "/",
    authorize(ROLES.CUSTOMER),
    [
        body("service_id")
            .if(body("service_slug").not().exists({ values: "null" }))
            .isInt({ min: 1 })
            .withMessage("service_id or service_slug is required"),
        body("service_slug")
            .optional({ values: "null" })
            .isSlug()
            .withMessage("Invalid service_slug"),
        body("booking_date")
            .isISO8601({ strict: true })
            .bail()
            .matches(/^\d{4}-\d{2}-\d{2}$/)
            .withMessage("booking_date must look like 2026-12-10"),
        body("start_time")
            .isIn(TIME_SLOTS)
            .withMessage(`start_time must be one of: ${TIME_SLOTS.join(", ")}`),
        body("contact_name")
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Contact name is required")
            .isLength({ max: 100 })
            .withMessage("Contact name must be at most 100 characters"),
        body("contact_phone")
            .matches(/^[6-9]\d{9}$/)
            .withMessage("Enter a valid 10-digit Indian mobile number"),
        body("address_id")
            .optional({ values: "null" })
            .isInt({ min: 1 })
            .withMessage("Invalid address_id")
            .toInt(),
        body("address_text")
            .if(body("address_id").not().exists({ values: "null" }))
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("address_text is required when no address_id is given"),
        body("city")
            .if(body("address_id").not().exists({ values: "null" }))
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("City is required"),
        body("special_instructions")
            .optional({ values: "falsy" })
            .isString()
            .trim()
            .isLength({ max: 500 })
            .withMessage("Special instructions must be at most 500 characters")
    ],
    validate,
    createNewBooking
);

// My bookings (optional ?status=Pending)
router.get("/my", authorize(ROLES.CUSTOMER), [statusQuery], validate, getMyBookings);

// Cancel my booking
router.patch(
    "/:id/cancel",
    authorize(ROLES.CUSTOMER),
    [
        bookingIdParam,
        body("cancel_reason")
            .optional({ values: "falsy" })
            .isString()
            .trim()
            .isLength({ max: 300 })
            .withMessage("Cancel reason must be at most 300 characters")
    ],
    validate,
    cancelBooking
);

// ---------------- PROVIDER ----------------

// Open jobs I can take
router.get("/open", authorize(ROLES.PROVIDER), getOpenBookings);

// Jobs assigned to me (optional ?status=Accepted)
router.get("/assigned", authorize(ROLES.PROVIDER), [statusQuery], validate, getAssignedBookings);

// Take or turn down an open job
router.patch("/:id/accept", authorize(ROLES.PROVIDER), [bookingIdParam], validate, acceptBooking);
router.patch("/:id/reject", authorize(ROLES.PROVIDER), [bookingIdParam], validate, rejectBooking);

// Start / complete a job I accepted
router.patch(
    "/:id/status",
    authorize(ROLES.PROVIDER),
    [
        bookingIdParam,
        body("status")
            .isIn([STATUS.IN_PROGRESS, STATUS.COMPLETED])
            .withMessage(`status must be "${STATUS.IN_PROGRESS}" or "${STATUS.COMPLETED}"`)
    ],
    validate,
    updateBookingStatus
);

// ---------------- ANYONE INVOLVED ----------------
// Keep this LAST, so "/my", "/open" and "/assigned" aren't read as an :id

router.get("/:id", [bookingIdParam], validate, getBookingById);

export default router;
