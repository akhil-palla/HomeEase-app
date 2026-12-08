import express from "express";
import { body, param, query } from "express-validator";

import {
    getAllServices,
    getAllServicesForAdmin,
    getServiceById,
    createService,
    updateService,
    deleteService
} from "../controllers/serviceController.js";

import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Validate service ID (numbers only: used by admin routes)
const validateId = [
    param("id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid service ID")
        .toInt()
];

// Public lookup accepts an id (8) or a slug (ac-repair)
const validateIdOrSlug = [
    param("id")
        .custom((value) => /^\d+$/.test(value) || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value))
        .withMessage("Invalid service ID or slug")
];

// Filters for the lists
const listFilters = [
    query("category_id")
        .optional()
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid category ID"),

    query("category")
        .optional()
        .isSlug()
        .withMessage("Invalid category slug")
];

// Service input validation. On create the core fields are required;
// on update every field is optional and only the ones sent change.
const serviceValidation = (isUpdate) => {
    const required = (chain) => (isUpdate ? chain.optional() : chain);

    return [
        body("category_id")
            .optional()
            .isInt({ min: 1, max: 2147483647 })
            .withMessage("Valid category ID is required")
            .toInt(),

        body("category_slug")
            .optional()
            .isSlug()
            .withMessage("Invalid category slug"),

        required(body("service_name"))
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Service name is required")
            .isLength({ max: 100 })
            .withMessage("Service name cannot exceed 100 characters"),

        body("slug")
            .optional()
            .isSlug()
            .withMessage("Slug can only have lowercase letters, numbers and dashes"),

        body("subcategory_slug")
            .optional({ values: "null" })
            .isSlug()
            .withMessage("Invalid subcategory slug"),

        body("description")
            .optional({ values: "null" })
            .isString()
            .withMessage("Description must be a string"),

        body("image_url")
            .optional({ values: "null" })
            .isString()
            .withMessage("image_url must be a string"),

        required(body("base_price"))
            .isFloat({ min: 0, max: 99999999.99 })
            .withMessage("Invalid base price")
            .toFloat(),

        body("min_duration_mins")
            .optional({ values: "null" })
            .isInt({ min: 1, max: 1440 })
            .withMessage("min_duration_mins must be 1-1440")
            .toInt(),

        body("max_duration_mins")
            .optional({ values: "null" })
            .isInt({ min: 1, max: 1440 })
            .withMessage("max_duration_mins must be 1-1440")
            .toInt(),

        body("is_active")
            .optional()
            .isBoolean({ strict: true })
            .withMessage("is_active must be true or false")
    ];
};

// Public routes

// Get all services, or ?category_id=4 / ?category=plumbing
router.get(
    "/",
    listFilters,
    validate,
    getAllServices
);

// Admin: every service, hidden ones too (keep above "/:id")
router.get(
    "/all",
    protect,
    authorize(ROLES.ADMIN),
    listFilters,
    validate,
    getAllServicesForAdmin
);

// Get one service by id or slug
router.get(
    "/:id",
    validateIdOrSlug,
    validate,
    getServiceById
);

// Admin routes

// Create service
router.post(
    "/",
    protect,
    authorize(ROLES.ADMIN),
    serviceValidation(false),
    validate,
    createService
);

// Update service (only the fields sent)
router.put(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    serviceValidation(true),
    validate,
    updateService
);

// Delete service (hide it)
router.delete(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    validate,
    deleteService
);

export default router;
