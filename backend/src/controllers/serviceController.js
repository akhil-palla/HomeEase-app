import * as serviceModel from "../models/serviceModel.js";
import { getCategoryById } from "../models/categoryModel.js";
import ApiError from "../utils/ApiError.js";

// Get all services or filter by category
export const getAllServices = async (req, res) => {
    const { category_id } = req.query;

    let services;

    if (category_id) {
        services = await serviceModel.getServicesByCategory(category_id);
    } else {
        services = await serviceModel.getAllServices();
    }

    // Display only active services to public users
    services = services.filter(service => service.is_active === true);

    res.status(200).json({
        success: true,
        services
    });
};

// Get service by ID
export const getServiceById = async (req, res) => {
    const { id } = req.params;

    const service = await serviceModel.getServiceById(id);

    if (!service || !service.is_active) {
        throw new ApiError(404, "Service not found");
    }

    res.status(200).json({
        success: true,
        service
    });
};

// Create service
export const createService = async (req, res) => {
    const { category_id } = req.body;

    // Check whether category exists
    const category = await getCategoryById(category_id);

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    const service = await serviceModel.createService(req.body);

    res.status(201).json({
        success: true,
        message: "Service created successfully",
        service
    });
};

// Update service
export const updateService = async (req, res) => {
    const { id } = req.params;
    const { category_id } = req.body;

    // Check whether service exists
    const existingService = await serviceModel.getServiceById(id);

    if (!existingService) {
        throw new ApiError(404, "Service not found");
    }

    // Check whether category exists
    const category = await getCategoryById(category_id);

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    const service = await serviceModel.updateService(id, {
        ...req.body,
        is_active: req.body.is_active ?? existingService.is_active
    });

    if (!service) {
        throw new ApiError(404, "Service not found");
    }

    res.status(200).json({
        success: true,
        message: "Service updated successfully",
        service
    });
};

// Delete service (soft delete)
export const deleteService = async (req, res) => {
    const { id } = req.params;

    const existingService = await serviceModel.getServiceById(id);

    if (!existingService || !existingService.is_active) {
        throw new ApiError(404, "Service not found");
    }

    const service = await serviceModel.updateService(id, {
        ...existingService,
        is_active: false
    });

    if (!service) {
        throw new ApiError(404, "Service not found");
    }

    res.status(200).json({
        success: true,
        message: "Service deactivated successfully",
        service
    });
};