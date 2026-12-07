import express from "express";
import { body } from "express-validator";
import {
    registerUser,
    loginUser,
    getMe
} from "../controllers/authController.js";
import { protect } from "../middlewares/protect.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();
//user registration
router.post(
    "/register",
    [
        body("full_name")
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Full name is required")
            .isLength({max:100})
            .withMessage("Full name must be at most 100 characters"),
        body("email")
            .isEmail()
            .withMessage("Valid email is required")
            .normalizeEmail(),
        body("phone")
            .isString()
            .bail()
            .matches(/^[0-9]{10}$/)
            .withMessage("Phone number must contain 10 digits"),
        body("password")
            .isString()
            .bail()
            .isLength({min:8})
            .withMessage("Password must contain at least 8 characters")
            .bail()
            .custom(value => Buffer.byteLength(value, "utf8") <= 72)
            .withMessage("Password is too long"),
        body("role")
            .optional()
            .isIn([ROLES.CUSTOMER,ROLES.PROVIDER])
            .withMessage("Invalid registration role")     
    ],
    validate,
    registerUser
);

//user login
router.post(
    "/login",
    [
        body("email")
            .isEmail()
            .withMessage("Valid email is required")
            .normalizeEmail(),
        body("password")
            .isString()
            .bail()
            .notEmpty()
            .withMessage("Password is required")
    ],
    validate,
    loginUser
);

//Get logged-in user profile
router.get("/me",protect,getMe);
export default router;
