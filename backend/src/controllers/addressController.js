import ApiError from "../utils/ApiError.js";
import { CITIES } from "../constants/enums.js";
import {
    findAddressesByUser,
    findUserAddress,
    createAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress
} from "../models/addressModel.js";

const checkCity = (city) => {
    if (city !== undefined && !CITIES.includes(city)) {
        throw new ApiError(400, `We don't serve ${city} yet`);
    }
};

// GET /api/addresses
export const getMyAddresses = async (req, res) => {
    const addresses = await findAddressesByUser(req.user.user_id);
    res.status(200).json({ success: true, count: addresses.length, addresses });
};

// GET /api/addresses/:id
export const getAddress = async (req, res) => {
    const address = await findUserAddress(req.params.id, req.user.user_id);
    if (!address) {
        throw new ApiError(404, "Address not found");
    }
    res.status(200).json({ success: true, address });
};

// POST /api/addresses
export const addAddress = async (req, res) => {
    checkCity(req.body.city);
    const address = await createAddress(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: "Address added", address });
};

// PATCH /api/addresses/:id
export const editAddress = async (req, res) => {
    checkCity(req.body.city);
    const address = await updateAddress(req.params.id, req.user.user_id, req.body);
    if (!address) {
        throw new ApiError(404, "Address not found");
    }
    res.status(200).json({ success: true, message: "Address updated", address });
};

// PATCH /api/addresses/:id/default
export const makeDefaultAddress = async (req, res) => {
    const address = await setDefaultAddress(req.params.id, req.user.user_id);
    if (!address) {
        throw new ApiError(404, "Address not found");
    }
    res.status(200).json({ success: true, message: "Default address updated", address });
};

// DELETE /api/addresses/:id
export const removeAddress = async (req, res) => {
    const address = await deleteAddress(req.params.id, req.user.user_id);
    if (!address) {
        throw new ApiError(404, "Address not found");
    }
    res.status(200).json({ success: true, message: "Address deleted" });
};
