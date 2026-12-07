import express from "express";
import { body, param, query } from "express-validator";
import {
    getDashboard,
    getUsers,
    changeUserStatus,
    getProviders,
    verifyProvider,
    getAllBookings,
    getServices,
    addService,
    editService
} from "../controllers/adminController.js";
import { STATUS } from "../controllers/bookingController.js";
import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Everything here is admin-only
router.use(protect, authorize(ROLES.ADMIN));

const idParam = (label) => param("id").isInt({ min: 1 }).withMessage(`${label} id must be a positive number`).toInt();
const pagingQuery = [
    query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
    query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be 1-100")
];
const trueFalseQuery = (name) => query(name).optional().isIn(["true", "false"]).withMessage(`${name} must be true or false`);

// ---------------- DASHBOARD ----------------
router.get("/dashboard", getDashboard);

// ---------------- USERS ----------------
router.get(
    "/users",
    [
        query("role").optional().isIn(Object.values(ROLES)).withMessage("Invalid role"),
        query("search").optional().isString().isLength({ max: 100 }),
        trueFalseQuery("is_active"),
        ...pagingQuery
    ],
    validate,
    getUsers
);
router.patch(
    "/users/:id/status",
    [idParam("User"), body("is_active").isBoolean({ strict: true }).withMessage("is_active must be true or false")],
    validate,
    changeUserStatus
);

// ---------------- PROVIDERS ----------------
router.get(
    "/providers",
    [
        query("verification_status").optional().isIn(["pending", "approved", "rejected"])
            .withMessage("verification_status must be pending, approved or rejected"),
        ...pagingQuery
    ],
    validate,
    getProviders
);
router.patch(
    "/providers/:id/verification",
    [
        idParam("Provider"),
        body("verification_status").isIn(["approved", "rejected"])
            .withMessage("verification_status must be approved or rejected")
    ],
    validate,
    verifyProvider
);

// ---------------- BOOKINGS ----------------
router.get(
    "/bookings",
    [
        query("status").optional().isIn(Object.values(STATUS)).withMessage("Invalid status"),
        query("city").optional().isString().isLength({ max: 100 }),
        query("from").optional().isISO8601({ strict: true }).withMessage("from must be a date like 2026-12-01"),
        query("to").optional().isISO8601({ strict: true }).withMessage("to must be a date like 2026-12-31"),
        query("search").optional().isString().isLength({ max: 100 }),
        ...pagingQuery
    ],
    validate,
    getAllBookings
);

// ---------------- SERVICES ----------------
const serviceFields = (isEdit) => {
    const req = (chain) => (isEdit ? chain.optional() : chain);
    return [
        body("category_id").optional().isInt({ min: 1 }).withMessage("Invalid category_id").toInt(),
        body("category_slug").optional().isSlug().withMessage("Invalid category_slug"),
        req(body("service_name")).isString().bail().trim()
            .notEmpty().withMessage("service_name is required")
            .isLength({ max: 100 }).withMessage("service_name must be at most 100 characters"),
        body("slug").optional().isSlug().withMessage("slug can only have lowercase letters, numbers and dashes"),
        body("subcategory_slug").optional({ values: "null" }).isSlug().withMessage("Invalid subcategory_slug"),
        body("description").optional({ values: "null" }).isString().trim(),
        body("image_url").optional({ values: "null" }).isString().trim().isLength({ max: 500 }),
        req(body("base_price")).isFloat({ min: 0, max: 1000000 }).withMessage("base_price must be 0 or more").toFloat(),
        body("min_duration_mins").optional({ values: "null" }).isInt({ min: 1, max: 1440 })
            .withMessage("min_duration_mins must be 1-1440").toInt(),
        body("max_duration_mins").optional({ values: "null" }).isInt({ min: 1, max: 1440 })
            .withMessage("max_duration_mins must be 1-1440").toInt(),
        body("is_active").optional().isBoolean({ strict: true }).withMessage("is_active must be true or false")
    ];
};

router.get(
    "/services",
    [query("category").optional().isSlug().withMessage("Invalid category"), trueFalseQuery("is_active")],
    validate,
    getServices
);
router.post("/services", serviceFields(false), validate, addService);
router.patch("/services/:id", [idParam("Service"), ...serviceFields(true)], validate, editService);

export default router;
