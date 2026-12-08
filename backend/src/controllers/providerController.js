import * as providerModel from "../models/providerModel.js";
import * as availabilityModel from "../models/availabilityModel.js";
import { getServiceById } from "../models/serviceModel.js";
import ApiError from "../utils/ApiError.js";
import { CITIES } from "../constants/enums.js";
import { findUserById } from "../models/userModel.js";

// Helper: Get logged-in provider profile
const getLoggedInProvider = async (req) => {
    const provider = await providerModel.getProviderByUserId(
        req.user.user_id
    );

    if (!provider) {
        throw new ApiError(404, "Provider profile not found");
    }

    return provider;
};

// Create provider profile
export const createProviderProfile = async (req, res) => {
    const userId = req.user.user_id;

    const existingProvider =
        await providerModel.getProviderByUserId(userId);

    if (existingProvider) {
        throw new ApiError(409, "Provider profile already exists");
    }

    // Bookings match jobs by city, so every provider needs one
    const user = await findUserById(userId);
    const city = req.body.city ?? user?.city;

    if (!city || !CITIES.includes(city)) {
        throw new ApiError(400, `city is required and must be one of: ${CITIES.join(", ")}`);
    }

    const provider = await providerModel.createProviderProfile(
        userId,
        { ...req.body, city }
    );

    res.status(201).json({
        success: true,
        message: "Provider profile created successfully",
        provider
    });
};

// Get own provider profile
export const getMyProfile = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    res.status(200).json({
        success: true,
        provider
    });
};

// Update provider profile
export const updateProviderProfile = async (req, res) => {
    await getLoggedInProvider(req);

    if (req.body.city !== undefined && !CITIES.includes(req.body.city)) {
        throw new ApiError(400, `city must be one of: ${CITIES.join(", ")}`);
    }

    const provider = await providerModel.updateProviderProfile(
        req.user.user_id,
        req.body
    );

    res.status(200).json({
        success: true,
        message: "Provider profile updated successfully",
        provider
    });
};

// Get all approved and available providers (optional ?city=Hyderabad)
export const getAllProviders = async (req, res) => {
    const providers = await providerModel.getAllProviders({ city: req.query.city });

    res.status(200).json({
        success: true,
        providers
    });
};

// Get public provider details
export const getProviderById = async (req, res) => {
    const provider = await providerModel.getProviderById(
        req.params.id
    );

    if (!provider || provider.verification_status !== "approved" || !provider.user_is_active) {
        throw new ApiError(404, "Provider not found");
    }

    delete provider.user_is_active;

    res.status(200).json({
        success: true,
        provider
    });
};

// Add provider service
export const addProviderService = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const service = await getServiceById(req.body.service_id);

    if (!service || !service.is_active) {
        throw new ApiError(404, "Service not found");
    }

    const existingServices =
        await providerModel.getProviderServices(
            provider.provider_id
        );

    const duplicate = existingServices.find(
        item => Number(item.service_id) === Number(req.body.service_id)
    );

    if (duplicate) {
        throw new ApiError(409, "Service already added");
    }

    const providerService = await providerModel.addProviderService(
        provider.provider_id,
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Provider service added successfully",
        service: providerService
    });
};

// Get own provider services
export const getMyServices = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const services = await providerModel.getProviderServices(
        provider.provider_id
    );

    res.status(200).json({
        success: true,
        services
    });
};

// Update provider service
export const updateProviderService = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const services = await providerModel.getProviderServices(
        provider.provider_id
    );

    const existing = services.find(
        item =>
            Number(item.provider_service_id) === Number(req.params.id)
    );

    if (!existing) {
        throw new ApiError(404, "Provider service not found");
    }

    const service = await providerModel.updateProviderService(
        provider.provider_id,
        req.params.id,
        req.body
    );

    if (!service) {
        throw new ApiError(404, "Provider service not found");
    }

    res.status(200).json({
        success: true,
        message: "Provider service updated successfully",
        service
    });
};

// Deactivate provider service
export const deleteProviderService = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const service = await providerModel.deleteProviderService(
        provider.provider_id,
        req.params.id
    );

    if (!service) {
        throw new ApiError(404, "Provider service not found");
    }

    res.status(200).json({
        success: true,
        message: "Service removed from your list"
    });
};

// Helper: Validate availability date and time
const validateAvailabilityTime = (date, startTime, endTime) => {
    // HomeEase uses Indian Standard Time
    const start = new Date(`${date}T${startTime}+05:30`);
    const end = new Date(`${date}T${endTime}+05:30`);

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
    ) {
        throw new ApiError(400, "Invalid date or time");
    }

    if (start <= new Date()) {
        throw new ApiError(400, "Availability must be in the future");
    }

    if (end <= start) {
        throw new ApiError(400, "End time must be greater than start time");
    }
};

// Create availability
export const createAvailability = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const {
        available_date,
        start_time,
        end_time,
        is_available = true
    } = req.body;

    validateAvailabilityTime(
        available_date,
        start_time,
        end_time
    );

    if (is_available) {
        const overlapping =
            await availabilityModel.checkOverlappingAvailability(
                provider.provider_id,
                available_date,
                start_time,
                end_time
            );

        if (overlapping) {
            throw new ApiError(409, "Availability time slot overlaps");
        }
    }

    const availability = await availabilityModel.createAvailability(
        provider.provider_id,
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Availability added successfully",
        availability
    });
};

// Get own availability
export const getMyAvailability = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const availability =
        await availabilityModel.getProviderAvailability(
            provider.provider_id
        );

    res.status(200).json({
        success: true,
        availability
    });
};

// Update availability
export const updateAvailability = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const existing = await availabilityModel.getAvailabilityById(
        provider.provider_id,
        req.params.id
    );

    if (!existing) {
        throw new ApiError(404, "Availability not found");
    }

    const {
        available_date,
        start_time,
        end_time
    } = req.body;

    const is_available =
        req.body.is_available ?? existing.is_available;

    validateAvailabilityTime(
        available_date,
        start_time,
        end_time
    );

    if (is_available) {
        const overlapping =
            await availabilityModel.checkOverlappingAvailability(
                provider.provider_id,
                available_date,
                start_time,
                end_time,
                req.params.id
            );

        if (overlapping) {
            throw new ApiError(409, "Availability time slot overlaps");
        }
    }

    const availability = await availabilityModel.updateAvailability(
        provider.provider_id,
        req.params.id,
        {
            available_date,
            start_time,
            end_time,
            is_available
        }
    );

    if (!availability) {
        throw new ApiError(404, "Availability not found");
    }

    res.status(200).json({
        success: true,
        message: "Availability updated successfully",
        availability
    });
};

// Deactivate availability
export const deleteAvailability = async (req, res) => {
    const provider = await getLoggedInProvider(req);

    const availability = await availabilityModel.deleteAvailability(
        provider.provider_id,
        req.params.id
    );

    if (!availability) {
        throw new ApiError(404, "Availability not found");
    }

    res.status(200).json({
        success: true,
        message: "Availability deactivated successfully"
    });
};

// Get available slots for customers
export const getAvailableSlots = async (req, res) => {
    const provider = await providerModel.getProviderById(
        req.params.id
    );

    if (!provider || provider.verification_status !== "approved" || !provider.user_is_active) {
        throw new ApiError(404, "Provider not found");
    }

    const availability =
        provider.is_available
            ? await availabilityModel.getAvailableSlots(
                provider.provider_id
            )
            : [];

    res.status(200).json({
        success: true,
        availability
    });
};