import express from "express";
import { body, param } from "express-validator";

import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from "../controllers/categoryController.js";

import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Category ID validation
const validateId = [
    param("id")
        .isInt({ min: 1, max: 2147483647 })
        .withMessage("Invalid category ID")
];

// Category body validation
const categoryValidation = [
    body("category_name")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max: 100 })
        .withMessage("Valid category name is required"),

    body("description")
        .optional({ values: "null" })
        .isString()
        .withMessage("Description must be a string")
];

// Public routes
router.get("/", getAllCategories);

router.get(
    "/:id",
    validateId,
    validate,
    getCategoryById
);

// Admin routes
router.post(
    "/",
    protect,
    authorize(ROLES.ADMIN),
    categoryValidation,
    validate,
    createCategory
);

router.put(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    categoryValidation,
    validate,
    updateCategory
);

router.delete(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    validate,
    deleteCategory
);

export default router;