import express from "express";
import { body, param, query } from "express-validator";
import {
    raiseComplaint,
    getMyComplaints,
    getComplaint,
    getAllComplaints,
    respondToComplaint,
    COMPLAINT_STATUS,
    COMPLAINT_PRIORITY
} from "../controllers/complaintController.js";
import { protect } from "../middlewares/protect.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";

const router = express.Router();

const complaintIdParam = param("id")
    .isInt({ min: 1 })
    .withMessage("Complaint id must be a positive number")
    .toInt();

router.use(protect);

// ---------------- CUSTOMER / PROVIDER ----------------
router.post(
    "/",
    authorize(ROLES.CUSTOMER, ROLES.PROVIDER),
    [
        body("subject")
            .isString().bail().trim()
            .notEmpty().withMessage("Subject is required")
            .isLength({ max: 150 }).withMessage("Subject must be at most 150 characters"),
        body("description")
            .isString().bail().trim()
            .notEmpty().withMessage("Description is required")
            .isLength({ max: 2000 }).withMessage("Description must be at most 2000 characters"),
        body("complaint_type")
            .optional({ values: "falsy" })
            .isString().trim()
            .isLength({ max: 50 }).withMessage("complaint_type must be at most 50 characters"),
        body("booking_id")
            .optional({ values: "null" })
            .isInt({ min: 1 }).withMessage("Invalid booking_id")
            .toInt()
    ],
    validate,
    raiseComplaint
);
router.get("/my", authorize(ROLES.CUSTOMER, ROLES.PROVIDER), getMyComplaints);

// ---------------- ADMIN ----------------
router.get(
    "/",
    authorize(ROLES.ADMIN),
    [
        query("status").optional().isIn(COMPLAINT_STATUS)
            .withMessage(`status must be one of: ${COMPLAINT_STATUS.join(", ")}`),
        query("priority").optional().isIn(COMPLAINT_PRIORITY)
            .withMessage(`priority must be one of: ${COMPLAINT_PRIORITY.join(", ")}`),
        query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more"),
        query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be 1-100")
    ],
    validate,
    getAllComplaints
);
router.patch(
    "/:id",
    authorize(ROLES.ADMIN),
    [
        complaintIdParam,
        body("status").optional().isIn(COMPLAINT_STATUS)
            .withMessage(`status must be one of: ${COMPLAINT_STATUS.join(", ")}`),
        body("priority").optional().isIn(COMPLAINT_PRIORITY)
            .withMessage(`priority must be one of: ${COMPLAINT_PRIORITY.join(", ")}`),
        body("admin_response").optional().isString().bail().trim()
            .notEmpty().withMessage("admin_response can't be empty")
            .isLength({ max: 2000 }).withMessage("admin_response must be at most 2000 characters")
    ],
    validate,
    respondToComplaint
);

// ---------------- OWNER OR ADMIN (keep last) ----------------
router.get("/:id", [complaintIdParam], validate, getComplaint);

export default router;
