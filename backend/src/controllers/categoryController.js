import * as categoryModel from "../models/categoryModel.js";
import ApiError from "../utils/ApiError.js";

// Get all categories
export const getAllCategories = async (req, res) => {
    const categories = await categoryModel.getAllCategories();

    res.status(200).json({
        success: true,
        categories
    });
};

// Get category by ID
export const getCategoryById = async (req, res) => {
    const category = await categoryModel.getCategoryById(
        req.params.id
    );

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    res.status(200).json({
        success: true,
        category
    });
};

// Create category
export const createCategory = async (req, res) => {
    const category = await categoryModel.createCategory(req.body);

    res.status(201).json({
        success: true,
        message: "Category created successfully",
        category
    });
};

// Update category
export const updateCategory = async (req, res) => {
    const category = await categoryModel.updateCategory(
        req.params.id,
        req.body
    );

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    res.status(200).json({
        success: true,
        message: "Category updated successfully",
        category
    });
};

// Delete category
export const deleteCategory = async (req, res) => {
    const category = await categoryModel.deleteCategory(
        req.params.id
    );

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    res.status(200).json({
        success: true,
        message: "Category deleted successfully"
    });
};