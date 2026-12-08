import pool from "../config/db.js";

// Get all categories
// Public visitors only see active ones; admins can ask for hidden ones too
export const getAllCategories = async ({ includeInactive = false } = {}) => {
    const result = await pool.query(
        `SELECT * FROM service_categories
         WHERE ($1::boolean = true OR is_active = true)
         ORDER BY category_id ASC`,
        [includeInactive]
    );

    return result.rows;
};

// Get category by ID (active only, unless an admin asks)
export const getCategoryById = async (categoryId, { includeInactive = false } = {}) => {
    const result = await pool.query(
        `SELECT * FROM service_categories
         WHERE category_id = $1
           AND ($2::boolean = true OR is_active = true)`,
        [categoryId, includeInactive]
    );

    return result.rows[0];
};

// Create category
// slug is required by the table (e.g. "pest-control"), so the controller always sends one
export const createCategory = async (categoryData) => {
    const { category_name, slug, description, image_url } = categoryData;

    const result = await pool.query(
        `INSERT INTO service_categories
        (category_name, slug, description, image_url)
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [category_name, slug, description ?? null, image_url ?? null]
    );

    return result.rows[0];
};

// Update category: only the fields that were sent are changed,
// so editing the name doesn't wipe the description
const EDITABLE_FIELDS = ["category_name", "slug", "description", "image_url", "is_active"];

export const updateCategory = async (categoryId, categoryData) => {
    const fields = EDITABLE_FIELDS.filter((field) => categoryData[field] !== undefined);

    if (fields.length === 0) {
        return getCategoryById(categoryId, { includeInactive: true });
    }

    const setClause = fields.map((field, i) => `${field} = $${i + 2}`).join(", ");

    const result = await pool.query(
        `UPDATE service_categories
         SET ${setClause}
         WHERE category_id = $1
         RETURNING *`,
        [categoryId, ...fields.map((field) => categoryData[field])]
    );

    return result.rows[0];
};

// "Delete" = hide the category.
// Services and old bookings still point at it, so a real DELETE would be refused
// by the database. Hidden categories disappear from the public list.
export const deleteCategory = async (categoryId) => {
    const result = await pool.query(
        `UPDATE service_categories
         SET is_active = false
         WHERE category_id = $1
         RETURNING *`,
        [categoryId]
    );

    return result.rows[0];
};
