import express from "express";
import { body, param, query } from "express-validator";

import * as providerController from "../controllers/providerController.js";

import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Provider authorization
const providerOnly = [
    protect,
    authorize(ROLES.PROVIDER)
];

// ID validation
const validateId = [
    param("id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid ID")
];

// Provider profile validation
const profileValidation = [
    body("specialty")
        .optional({ values: "null" })
        .isString()
        .bail()
        .trim()
        .isLength({ max: 150 })
        .withMessage("Specialty cannot exceed 150 characters"),

    body("city")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("City can't be empty"),

    body("experience_years")
        .optional()
        .isInt({ min: 0, max: 2147483647 })
        .withMessage("Experience must be a non-negative integer"),

    body("qualification")
        .optional({ values: "null" })
        .isString()
        .bail()
        .trim()
        .isLength({ max: 150 })
        .withMessage("Qualification cannot exceed 150 characters")
];

// Update profile validation
const updateProfileValidation = [
    ...profileValidation,

    body("is_available")
        .optional()
        .isBoolean({ strict: true })
        .withMessage("is_available must be true or false")
];

// Add provider service validation
const addServiceValidation = [
    body("service_id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Valid service ID is required"),

    body("price")
        .optional({ values: "null" })
        .isFloat({ min: 0, max: 99999999.99 })
        .withMessage("Invalid service price"),

    body("description")
        .optional({ values: "null" })
        .isString()
        .withMessage("Description must be a string"),

    body("experience_years")
        .optional()
        .isInt({ min: 0, max: 2147483647 })
        .withMessage("Invalid experience")
];

// Update provider service validation
const updateServiceValidation = [
    body("price")
        .optional()
        .isFloat({ min: 0, max: 99999999.99 })
        .withMessage("Invalid service price"),

    body("description")
        .optional({ values: "null" })
        .isString()
        .withMessage("Description must be a string"),

    body("experience_years")
        .optional()
        .isInt({ min: 0, max: 2147483647 })
        .withMessage("Invalid experience")
];

// Availability validation
const availabilityValidation = [
    body("available_date")
        .isString()
        .bail()
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Valid date is required in YYYY-MM-DD format"),

    body("start_time")
        .isString()
        .bail()
        .matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
        .withMessage("Invalid start time"),

    body("end_time")
        .isString()
        .bail()
        .matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
        .withMessage("Invalid end time"),

    body("is_available")
        .optional()
        .isBoolean({ strict: true })
        .withMessage("is_available must be a boolean")
];

// ==============================
// PROVIDER PROFILE ROUTES
// ==============================

router.post(
    "/profile",
    providerOnly,
    profileValidation,
    validate,
    providerController.createProviderProfile
);

router.get(
    "/profile",
    providerOnly,
    providerController.getMyProfile
);

router.put(
    "/profile",
    providerOnly,
    updateProfileValidation,
    validate,
    providerController.updateProviderProfile
);

// ==============================
// PROVIDER SERVICE ROUTES
// ==============================

router.post(
    "/services",
    providerOnly,
    addServiceValidation,
    validate,
    providerController.addProviderService
);

router.get(
    "/services",
    providerOnly,
    providerController.getMyServices
);

router.put(
    "/services/:id",
    providerOnly,
    validateId,
    updateServiceValidation,
    validate,
    providerController.updateProviderService
);

router.delete(
    "/services/:id",
    providerOnly,
    validateId,
    validate,
    providerController.deleteProviderService
);

// ==============================
// PROVIDER AVAILABILITY ROUTES
// ==============================

router.post(
    "/availability",
    providerOnly,
    availabilityValidation,
    validate,
    providerController.createAvailability
);

router.get(
    "/availability",
    providerOnly,
    providerController.getMyAvailability
);

router.put(
    "/availability/:id",
    providerOnly,
    validateId,
    availabilityValidation,
    validate,
    providerController.updateAvailability
);

router.delete(
    "/availability/:id",
    providerOnly,
    validateId,
    validate,
    providerController.deleteAvailability
);

// ==============================
// PUBLIC PROVIDER ROUTES
// ==============================

router.get(
    "/",
    query("city").optional().isString().isLength({ max: 100 }),
    validate,
    providerController.getAllProviders
);

router.get(
    "/:id/availability",
    validateId,
    validate,
    providerController.getAvailableSlots
);

router.get(
    "/:id",
    validateId,
    validate,
    providerController.getProviderById
);

export default router;