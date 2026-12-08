import pool from "../config/db.js";

// Every service row comes back with its category's name and slug
const SERVICE_SELECT = `
    SELECT s.*, c.category_name, c.slug AS category_slug
    FROM services s
    JOIN service_categories c
    ON s.category_id = c.category_id
`;

// Get services
// Public: only active services in active categories.
// Admin (includeInactive): everything.
// Optional filter by category id or category slug.
export const getAllServices = async ({ categoryId, categorySlug, includeInactive = false } = {}) => {
    const result = await pool.query(`
        ${SERVICE_SELECT}
        WHERE ($1::boolean = true OR (s.is_active = true AND c.is_active = true))
          AND ($2::int IS NULL OR s.category_id = $2)
          AND ($3::text IS NULL OR c.slug = $3)
        ORDER BY c.category_name ASC, s.service_name ASC
    `, [includeInactive, categoryId ?? null, categorySlug ?? null]);

    return result.rows;
};

// Get one service by its id or its slug (the frontend uses slugs)
export const getService = async ({ serviceId, slug }, { includeInactive = false } = {}) => {
    const result = await pool.query(`
        ${SERVICE_SELECT}
        WHERE (s.service_id = $1 OR s.slug = $2)
          AND ($3::boolean = true OR (s.is_active = true AND c.is_active = true))
        LIMIT 1
    `, [serviceId ?? null, slug ?? null, includeInactive]);

    return result.rows[0];
};

// Kept for other modules (provider) that look a service up by id
export const getServiceById = async (serviceId) =>
    getService({ serviceId }, { includeInactive: true });

// Columns an admin may set. The table has min/max duration columns,
// not one "estimated_duration".
const SERVICE_FIELDS = [
    "category_id",
    "service_name",
    "slug",
    "subcategory_slug",
    "description",
    "image_url",
    "base_price",
    "min_duration_mins",
    "max_duration_mins",
    "is_active"
];

// Create service (only the fields that were sent; the database fills the rest)
export const createService = async (serviceData) => {
    const fields = SERVICE_FIELDS.filter((field) => serviceData[field] !== undefined);

    const result = await pool.query(`
        INSERT INTO services (${fields.join(", ")})
        VALUES (${fields.map((_, i) => `$${i + 1}`).join(", ")})
        RETURNING service_id
    `, fields.map((field) => serviceData[field]));

    return getService({ serviceId: result.rows[0].service_id }, { includeInactive: true });
};

// Update service: only the fields that were sent are changed
export const updateService = async (serviceId, serviceData) => {
    const fields = SERVICE_FIELDS.filter((field) => serviceData[field] !== undefined);

    if (fields.length > 0) {
        const setClause = fields.map((field, i) => `${field} = $${i + 2}`).join(", ");
        const result = await pool.query(`
            UPDATE services
            SET ${setClause}
            WHERE service_id = $1
            RETURNING service_id
        `, [serviceId, ...fields.map((field) => serviceData[field])]);

        if (!result.rows[0]) {
            return undefined;
        }
    }

    return getService({ serviceId }, { includeInactive: true });
};

// "Delete" = hide the service. Old bookings still point at it.
export const deactivateService = async (serviceId) => {
    const result = await pool.query(`
        UPDATE services
        SET is_active = false
        WHERE service_id = $1
        RETURNING service_id
    `, [serviceId]);

    return result.rows[0];
};
