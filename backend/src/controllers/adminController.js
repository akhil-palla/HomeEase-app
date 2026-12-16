import ApiError from "../utils/ApiError.js";
import { ROLES } from "../constants/enums.js";
import { findAllBookings } from "../models/bookingModel.js";
import { notify } from "../models/notificationModel.js";
import {
    getDashboardStats,
    findUsers,
    findUserById,
    setUserActive,
    findProviders,
    setProviderVerification,
    findServicesForAdmin,
    findServiceForAdmin,
    findCategory,
    createService,
    updateService
} from "../models/adminModel.js";

// ?page=2&limit=20  ->  { page, limit, offset }
const paging = (query) => {
    const limit = Math.min(Number(query.limit) || 20, 100);
    const page = Math.max(Number(query.page) || 1, 1);
    return { page, limit, offset: (page - 1) * limit };
};

// "true" / "false" / missing  ->  true / false / undefined
const toBoolean = (value) => (value === undefined ? undefined : value === "true");

// "AC Repair & Service" -> "ac-repair-service"
const slugify = (text) =>
    text.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// ---------------------------------------------------------------------
// DASHBOARD
// ---------------------------------------------------------------------

// GET /api/admin/dashboard
export const getDashboard = async (req, res) => {
    const stats = await getDashboardStats();
    res.status(200).json({ success: true, stats });
};

// ---------------------------------------------------------------------
// USERS
// ---------------------------------------------------------------------

// GET /api/admin/users?role=customer&search=rahul&is_active=true&page=1&limit=20
export const getUsers = async (req, res) => {
    const { page, limit, offset } = paging(req.query);
    const { users, total } = await findUsers({
        role: req.query.role,
        search: req.query.search?.trim() || undefined,
        isActive: toBoolean(req.query.is_active),
        limit,
        offset
    });
    res.status(200).json({ success: true, page, limit, total, count: users.length, users });
};

// PATCH /api/admin/users/:id/status   body: { is_active: false }
export const changeUserStatus = async (req, res) => {
    const target = await findUserById(req.params.id);
    if (!target) {
        throw new ApiError(404, "User not found");
    }
    if (target.user_id === req.user.user_id) {
        throw new ApiError(400, "You can't deactivate your own account");
    }
    if (target.role === ROLES.ADMIN) {
        throw new ApiError(403, "Admin accounts can't be changed here");
    }

    const user = await setUserActive(target.user_id, req.body.is_active);
    res.status(200).json({
        success: true,
        message: user.is_active ? "User activated" : "User deactivated",
        user
    });
};

// ---------------------------------------------------------------------
// PROVIDERS
// ---------------------------------------------------------------------

// GET /api/admin/providers?verification_status=pending
export const getProviders = async (req, res) => {
    const { page, limit, offset } = paging(req.query);
    const { providers, total } = await findProviders({
        verificationStatus: req.query.verification_status,
        limit,
        offset
    });
    res.status(200).json({ success: true, page, limit, total, count: providers.length, providers });
};

// PATCH /api/admin/providers/:id/verification   body: { verification_status: "approved" }
export const verifyProvider = async (req, res) => {
    const { verification_status } = req.body;
    const provider = await setProviderVerification(req.params.id, verification_status);
    if (!provider) {
        throw new ApiError(404, "Provider not found");
    }

    await notify(provider.user_id,
        verification_status === "approved" ? "Account approved" : "Account not approved",
        verification_status === "approved"
            ? "Your provider account is approved. You can now accept jobs."
            : "Your provider account was not approved. Please contact support.",
        "provider", provider.provider_id);

    res.status(200).json({ success: true, message: `Provider ${verification_status}`, provider });
};

// ---------------------------------------------------------------------
// BOOKINGS
// ---------------------------------------------------------------------

// GET /api/admin/bookings?status=Pending&city=Hyderabad&from=2026-12-01&to=2026-12-31&search=rahul
export const getAllBookings = async (req, res) => {
    const { page, limit, offset } = paging(req.query);
    const { bookings, total } = await findAllBookings({
        status: req.query.status,
        city: req.query.city,
        from: req.query.from,
        to: req.query.to,
        search: req.query.search?.trim() || undefined,
        limit,
        offset
    });
    res.status(200).json({ success: true, page, limit, total, count: bookings.length, bookings });
};

// ---------------------------------------------------------------------
// SERVICES
// ---------------------------------------------------------------------

// GET /api/admin/services?category=plumbing&is_active=false
export const getServices = async (req, res) => {
    const services = await findServicesForAdmin({
        categorySlug: req.query.category,
        isActive: toBoolean(req.query.is_active)
    });
    res.status(200).json({ success: true, count: services.length, services });
};

// Accepts category_id or category_slug, returns the category_id to save
const resolveCategory = async (body) => {
    if (body.category_id === undefined && body.category_slug === undefined) return undefined;
    const category = await findCategory({ categoryId: body.category_id, categorySlug: body.category_slug });
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    return category.category_id;
};

// Duplicate slug or name -> a clear message instead of the generic one
const saveService = async (save) => {
    try {
        return await save();
    } catch (error) {
        if (error.code === "23505") {
            throw new ApiError(409, "A service with this slug already exists");
        }
        if (error.code === "23514") {
            throw new ApiError(400, "max_duration_mins can't be less than min_duration_mins");
        }
        throw error;
    }
};

// POST /api/admin/services
export const addService = async (req, res) => {
    const category_id = await resolveCategory(req.body);
    if (!category_id) {
        throw new ApiError(400, "category_id or category_slug is required");
    }
    const { category_slug, ...fields } = req.body;
    const service = await saveService(() => createService({
        ...fields,
        category_id,
        slug: req.body.slug || slugify(req.body.service_name)
    }));
    res.status(201).json({ success: true, message: "Service created", service });
};

// PATCH /api/admin/services/:id   (any fields, e.g. { base_price: 599 } or { is_active: false })
export const editService = async (req, res) => {
    const existing = await findServiceForAdmin(req.params.id);
    if (!existing) {
        throw new ApiError(404, "Service not found");
    }
    const category_id = await resolveCategory(req.body);
    const { category_slug, ...fields } = req.body;
    const service = await saveService(() => updateService(existing.service_id, { ...fields, category_id }));
    res.status(200).json({ success: true, message: "Service updated", service });
};
