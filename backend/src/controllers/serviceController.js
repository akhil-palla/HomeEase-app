import * as serviceModel from "../models/serviceModel.js";
import { getCategoryById } from "../models/categoryModel.js";
import pool from "../config/db.js";
import ApiError from "../utils/ApiError.js";

// "AC Repair & Service" -> "ac-repair-and-service"
const makeSlug = (text) =>
    text.toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

// Accepts category_id or category_slug; returns the category id to save.
// Admins may put a service in a hidden category, so hidden ones count too.
const resolveCategoryId = async ({ category_id, category_slug }) => {
    if (category_id === undefined && category_slug === undefined) {
        return undefined;
    }

    const category = category_id !== undefined
        ? await getCategoryById(category_id, { includeInactive: true })
        : (await pool.query(
            "SELECT * FROM service_categories WHERE slug = $1",
            [category_slug]
        )).rows[0];

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    return category.category_id;
};

// Turn database rule errors into clear messages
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

// Get all services (public): ?category_id=4 or ?category=plumbing
export const getAllServices = async (req, res) => {
    const services = await serviceModel.getAllServices({
        categoryId: req.query.category_id ? Number(req.query.category_id) : undefined,
        categorySlug: req.query.category
    });

    res.status(200).json({
        success: true,
        count: services.length,
        services
    });
};

// Get all services including hidden ones (admin)
export const getAllServicesForAdmin = async (req, res) => {
    const services = await serviceModel.getAllServices({
        categoryId: req.query.category_id ? Number(req.query.category_id) : undefined,
        categorySlug: req.query.category,
        includeInactive: true
    });

    res.status(200).json({
        success: true,
        count: services.length,
        services
    });
};

// Get one service (public) by id or slug: /api/services/8 or /api/services/ac-repair
export const getServiceById = async (req, res) => {
    const { id } = req.params;
    const lookup = /^\d+$/.test(id) ? { serviceId: Number(id) } : { slug: id };

    const service = await serviceModel.getService(lookup);

    if (!service) {
        throw new ApiError(404, "Service not found");
    }

    res.status(200).json({
        success: true,
        service
    });
};

// Create service (admin)
export const createService = async (req, res) => {
    const category_id = await resolveCategoryId(req.body);

    if (!category_id) {
        throw new ApiError(400, "category_id or category_slug is required");
    }

    const slug = req.body.slug || makeSlug(req.body.service_name);

    if (!slug) {
        throw new ApiError(400, "Service name must contain letters or numbers");
    }

    const { category_slug, ...fields } = req.body;
    const service = await saveService(() =>
        serviceModel.createService({ ...fields, category_id, slug })
    );

    res.status(201).json({
        success: true,
        message: "Service created successfully",
        service
    });
};

// Update service (admin): only the fields sent are changed
export const updateService = async (req, res) => {
    const { id } = req.params;

    const existingService = await serviceModel.getServiceById(id);

    if (!existingService) {
        throw new ApiError(404, "Service not found");
    }

    const category_id = await resolveCategoryId(req.body);
    const { category_slug, ...fields } = req.body;

    const service = await saveService(() =>
        serviceModel.updateService(id, { ...fields, category_id })
    );

    res.status(200).json({
        success: true,
        message: "Service updated successfully",
        service
    });
};

// Delete service = hide it (admin)
export const deleteService = async (req, res) => {
    const { id } = req.params;

    const service = await serviceModel.deactivateService(id);

    if (!service) {
        throw new ApiError(404, "Service not found");
    }

    res.status(200).json({
        success: true,
        message: "Service hidden. Send PUT with { \"is_active\": true } to show it again."
    });
};
