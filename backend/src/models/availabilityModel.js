import pool from "../config/db.js";

// Add provider availability
export const createAvailability = async (providerId, data) => {
    const {
        available_date,
        start_time,
        end_time,
        is_available = true
    } = data;

    const result = await pool.query(`
        INSERT INTO availability (
            provider_id,
            available_date,
            start_time,
            end_time,
            is_available
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [
        providerId,
        available_date,
        start_time,
        end_time,
        is_available
    ]);

    return result.rows[0];
};

// Get all availability slots of a provider
export const getProviderAvailability = async (providerId) => {
    const result = await pool.query(`
        SELECT *
        FROM availability
        WHERE provider_id = $1
        ORDER BY available_date ASC, start_time ASC
    `, [providerId]);

    return result.rows;
};

// Get availability by ID
export const getAvailabilityById = async (
    providerId,
    availabilityId
) => {
    const result = await pool.query(`
        SELECT *
        FROM availability
        WHERE availability_id = $1
        AND provider_id = $2
    `, [availabilityId, providerId]);

    return result.rows[0];
};

// Check overlapping time slots
export const checkOverlappingAvailability = async (
    providerId,
    availableDate,
    startTime,
    endTime,
    excludeId = null
) => {
    const result = await pool.query(`
        SELECT *
        FROM availability
        WHERE provider_id = $1
        AND available_date = $2
        AND start_time < $4
        AND end_time > $3
        AND is_available = true
        AND ($5::integer IS NULL OR availability_id != $5)
    `, [
        providerId,
        availableDate,
        startTime,
        endTime,
        excludeId
    ]);

    return result.rows[0];
};

// Update provider availability
export const updateAvailability = async (
    providerId,
    availabilityId,
    data
) => {
    const {
        available_date,
        start_time,
        end_time,
        is_available
    } = data;

    const result = await pool.query(`
        UPDATE availability
        SET available_date = $1,
            start_time = $2,
            end_time = $3,
            is_available = $4
        WHERE availability_id = $5
        AND provider_id = $6
        RETURNING *
    `, [
        available_date,
        start_time,
        end_time,
        is_available,
        availabilityId,
        providerId
    ]);

    return result.rows[0];
};

// Deactivate availability slot
export const deleteAvailability = async (
    providerId,
    availabilityId
) => {
    const result = await pool.query(`
        UPDATE availability
        SET is_available = false
        WHERE availability_id = $1
        AND provider_id = $2
        RETURNING *
    `, [availabilityId, providerId]);

    return result.rows[0];
};

// Get upcoming available slots for customers
export const getAvailableSlots = async (providerId) => {
    const result = await pool.query(`
        SELECT
            availability_id,
            provider_id,
            available_date,
            start_time,
            end_time
        FROM availability
        WHERE provider_id = $1
        AND is_available = true
        AND available_date + start_time > (now() AT TIME ZONE 'Asia/Kolkata')
        ORDER BY available_date ASC, start_time ASC
    `, [providerId]);

    return result.rows;
};