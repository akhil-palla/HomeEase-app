import pool from "../config/db.js";

// Get all categories
export const getAllCategories = async () => {
    const result = await pool.query(
        "SELECT * FROM service_categories ORDER BY category_id ASC"
    );

    return result.rows;
};

// Get category by ID
export const getCategoryById = async (categoryId) => {
    const result = await pool.query(
        "SELECT * FROM service_categories WHERE category_id = $1",
        [categoryId]
    );

    return result.rows[0];
};

// Create category
export const createCategory = async (categoryData) => {
    const { category_name, description } = categoryData;

    const result = await pool.query(
        `INSERT INTO service_categories
        (category_name, description)
        VALUES ($1, $2)
        RETURNING *`,
        [category_name, description]
    );

    return result.rows[0];
};

// Update category
export const updateCategory = async (categoryId, categoryData) => {
    const { category_name, description } = categoryData;

    const result = await pool.query(
        `UPDATE service_categories
         SET category_name = $1, description = $2
         WHERE category_id = $3
         RETURNING *`,
        [category_name, description, categoryId]
    );

    return result.rows[0];
};

// Delete category
export const deleteCategory = async (categoryId) => {
    const result = await pool.query(
        `DELETE FROM service_categories
         WHERE category_id = $1
         RETURNING *`,
        [categoryId]
    );

    return result.rows[0];
};