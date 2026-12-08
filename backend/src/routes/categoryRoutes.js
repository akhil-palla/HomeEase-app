import express from "express";
import { body, param } from "express-validator";

import {
    getAllCategories,
    getAllCategoriesForAdmin,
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
        .toInt()
];

// Category body validation
// On create, category_name is required; on update every field is optional
const categoryValidation = (isUpdate) => {
    const name = body("category_name");

    return [
        (isUpdate ? name.optional() : name)
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Category name is required")
            .isLength({ max: 100 })
            .withMessage("Category name must be at most 100 characters"),

        body("slug")
            .optional()
            .isSlug()
            .withMessage("Slug can only have lowercase letters, numbers and dashes")
            .isLength({ max: 100 }),

        body("description")
            .optional({ values: "null" })
            .isString()
            .withMessage("Description must be a string"),

        body("image_url")
            .optional({ values: "null" })
            .isString()
            .withMessage("image_url must be a string")
            .isLength({ max: 500 }),

        body("is_active")
            .optional()
            .isBoolean({ strict: true })
            .withMessage("is_active must be true or false")
    ];
};

// Public routes
router.get("/", getAllCategories);

// Admin: every category, hidden ones too (keep above "/:id")
router.get(
    "/all",
    protect,
    authorize(ROLES.ADMIN),
    getAllCategoriesForAdmin
);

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
    categoryValidation(false),
    validate,
    createCategory
);

router.put(
    "/:id",
    protect,
    authorize(ROLES.ADMIN),
    validateId,
    categoryValidation(true),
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
