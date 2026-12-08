import express from "express";
import { body, param, query } from "express-validator";

import {
    getAllServices,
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

// Validate service ID
const validateId = [
    param("id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid service ID")
];

// Service input validation
const serviceValidation = [
    body("category_id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Valid category ID is required"),

    body("service_name")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Service name is required")
        .isLength({ max: 100 })
        .withMessage("Service name cannot exceed 100 characters"),

    body("description")
        .optional({ values: "null" })
        .isString()
        .withMessage("Description must be a string"),

    body("base_price")
        .isFloat({ min: 0, max: 99999999.99 })
        .withMessage("Invalid base price"),

    body("estimated_duration")
        .optional({ values: "null" })
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Duration must be a positive integer"),

    body("is_active")
        .optional()
        .isBoolean()
        .withMessage("is_active must be a boolean")
        .toBoolean()
];

// Public routes

// Get all services or filter by category
router.get(
    "/",
    query("category_id")
        .optional()
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid category ID"),
    validate,
    getAllServices
);

// Get service by ID
router.get(
    "/:id",
    validateId,
    validate,
    getServiceById
);

// Admin routes

// Create service
router.post(
    "/",
    protect,
    authorize(ROLES.ADMIN),
    serviceValidation,
    validate,
    createService
);

// Update service
router.put(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    serviceValidation,
    validate,
    updateService
);

// Delete service (soft delete)
router.delete(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    validate,
    deleteService
);

export default router;