import express from "express";
import { body, param } from "express-validator";
import {
    getMyAddresses,
    getAddress,
    addAddress,
    editAddress,
    makeDefaultAddress,
    removeAddress
} from "../controllers/addressController.js";
import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

// Saved addresses are for customers
router.use(protect, authorize(ROLES.CUSTOMER));

const addressIdParam = param("id")
    .isInt({ min: 1 })
    .withMessage("Address id must be a positive number")
    .toInt();

// The same checks for add and edit. On edit every field is optional.
const addressFields = (isEdit) => {
    const text = (field, max, label) => {
        const chain = body(field);
        return (isEdit ? chain.optional() : chain.optional({ values: "falsy" }))
            .isString()
            .bail()
            .trim()
            .isLength({ max })
            .withMessage(`${label} must be at most ${max} characters`);
    };
    const city = body("city");
    return [
        text("house_no", 50, "House / flat number"),
        text("street", 150, "Street"),
        text("landmark", 150, "Landmark"),
        (isEdit ? city.optional() : city)
            .isString()
            .bail()
            .trim()
            .notEmpty()
            .withMessage("City is required"),
        text("state", 100, "State"),
        body("pincode")
            .optional({ values: isEdit ? "undefined" : "falsy" })
            .matches(/^\d{6}$/)
            .withMessage("Pincode must be 6 digits"),
        // To change the default after creating, use PATCH /:id/default
        ...(isEdit ? [] : [body("is_default")
            .optional()
            .isBoolean({ strict: true })
            .withMessage("is_default must be true or false")])
    ];
};

router.get("/", getMyAddresses);
router.post("/", addressFields(false), validate, addAddress);
router.get("/:id", [addressIdParam], validate, getAddress);
router.patch("/:id", [addressIdParam, ...addressFields(true)], validate, editAddress);
router.patch("/:id/default", [addressIdParam], validate, makeDefaultAddress);
router.delete("/:id", [addressIdParam], validate, removeAddress);

export default router;
