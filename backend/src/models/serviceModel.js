import pool from "../config/db.js";

// Get all services
export const getAllServices = async () => {
    const result = await pool.query(`
        SELECT s.*, c.category_name
        FROM services s
        JOIN service_categories c
        ON s.category_id = c.category_id
        ORDER BY s.service_id ASC
    `);

    return result.rows;
};

// Get service by ID
export const getServiceById = async (serviceId) => {
    const result = await pool.query(`
        SELECT s.*, c.category_name
        FROM services s
        JOIN service_categories c
        ON s.category_id = c.category_id
        WHERE s.service_id = $1
    `, [serviceId]);

    return result.rows[0];
};

// Get services by category
export const getServicesByCategory = async (categoryId) => {
    const result = await pool.query(`
        SELECT s.*, c.category_name
        FROM services s
        JOIN service_categories c
        ON s.category_id = c.category_id
        WHERE s.category_id = $1
        ORDER BY s.service_id ASC
    `, [categoryId]);

    return result.rows;
};

// Create service
export const createService = async (serviceData) => {
    const {
        category_id,
        service_name,
        description,
        base_price,
        estimated_duration,
        is_active = true
    } = serviceData;

    const result = await pool.query(`
        INSERT INTO services (
            category_id,
            service_name,
            description,
            base_price,
            estimated_duration,
            is_active
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `, [
        category_id,
        service_name,
        description,
        base_price,
        estimated_duration,
        is_active
    ]);

    return result.rows[0];
};

// Update service
export const updateService = async (serviceId, serviceData) => {
    const {
        category_id,
        service_name,
        description,
        base_price,
        estimated_duration,
        is_active
    } = serviceData;

    const result = await pool.query(`
        UPDATE services
        SET category_id = $1,
            service_name = $2,
            description = $3,
            base_price = $4,
            estimated_duration = $5,
            is_active = $6
        WHERE service_id = $7
        RETURNING *
    `, [
        category_id,
        service_name,
        description,
        base_price,
        estimated_duration,
        is_active,
        serviceId
    ]);

    return result.rows[0];
};

// Delete service
export const deleteService = async (serviceId) => {
    const result = await pool.query(`
        DELETE FROM services
        WHERE service_id = $1
        RETURNING *
    `, [serviceId]);

    return result.rows[0];
};