import * as categoryModel from "../models/categoryModel.js";
import ApiError from "../utils/ApiError.js";

// "Pest Control & Sanitation" -> "pest-control-and-sanitation"
const makeSlug = (text) =>
    text.toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

// A duplicate name or slug breaks a unique rule in the database (code 23505)
const saveCategory = async (save) => {
    try {
        return await save();
    } catch (error) {
        if (error.code === "23505") {
            throw new ApiError(409, "A category with this name or slug already exists");
        }
        throw error;
    }
};

// Get all categories
// Public: active only. Admin: GET /api/categories/all includes hidden ones.
export const getAllCategories = async (req, res) => {
    const categories = await categoryModel.getAllCategories();

    res.status(200).json({
        success: true,
        count: categories.length,
        categories
    });
};

export const getAllCategoriesForAdmin = async (req, res) => {
    const categories = await categoryModel.getAllCategories({ includeInactive: true });

    res.status(200).json({
        success: true,
        count: categories.length,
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
    const slug = req.body.slug || makeSlug(req.body.category_name);

    if (!slug) {
        throw new ApiError(400, "Category name must contain letters or numbers");
    }

    const category = await saveCategory(() =>
        categoryModel.createCategory({ ...req.body, slug })
    );

    res.status(201).json({
        success: true,
        message: "Category created successfully",
        category
    });
};

// Update category (only the fields sent are changed)
export const updateCategory = async (req, res) => {
    const category = await saveCategory(() =>
        categoryModel.updateCategory(req.params.id, req.body)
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

// Delete category = hide it (is_active = false)
export const deleteCategory = async (req, res) => {
    const category = await categoryModel.deleteCategory(
        req.params.id
    );

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    res.status(200).json({
        success: true,
        message: "Category hidden. Send PUT with { \"is_active\": true } to show it again."
    });
};
