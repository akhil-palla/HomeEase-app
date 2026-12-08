import pool from "../config/db.js";

// Create provider profile
export const createProviderProfile = async (userId, data) => {
    const {
        experience_years = 0,
        qualification = null
    } = data;

    const result = await pool.query(`
        INSERT INTO provider_profiles (
            user_id,
            experience_years,
            qualification
        )
        VALUES ($1, $2, $3)
        RETURNING *
    `, [
        userId,
        experience_years,
        qualification
    ]);

    return result.rows[0];
};

// Get provider profile by user ID
export const getProviderByUserId = async (userId) => {
    const result = await pool.query(`
        SELECT p.*, u.full_name, u.email, u.phone
        FROM provider_profiles p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.user_id = $1
    `, [userId]);

    return result.rows[0];
};

// Get provider by provider ID
export const getProviderById = async (providerId) => {
    const result = await pool.query(`
        SELECT p.*, u.full_name
        FROM provider_profiles p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.provider_id = $1
    `, [providerId]);

    return result.rows[0];
};

// Get all verified and available providers
export const getAllProviders = async () => {
    const result = await pool.query(`
        SELECT
            p.provider_id,
            u.full_name,
            p.experience_years,
            p.qualification,
            p.availability_status,
            p.verification_status
        FROM provider_profiles p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.verification_status = 'verified'
        AND p.availability_status = 'available'
        AND u.role = 'provider'
        ORDER BY p.provider_id ASC
    `);

    return result.rows;
};

// Update provider profile
export const updateProviderProfile = async (userId, data) => {
    const {
        experience_years,
        qualification,
        availability_status
    } = data;

    const result = await pool.query(`
        UPDATE provider_profiles
        SET experience_years = $1,
            qualification = $2,
            availability_status = $3
        WHERE user_id = $4
        RETURNING *
    `, [
        experience_years,
        qualification,
        availability_status,
        userId
    ]);

    return result.rows[0];
};

// Add service offered by provider
export const addProviderService = async (providerId, data) => {
    const {
        service_id,
        price,
        description = null,
        experience_years = 0
    } = data;

    const result = await pool.query(`
        INSERT INTO provider_services (
            provider_id,
            service_id,
            price,
            description,
            experience_years
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [
        providerId,
        service_id,
        price,
        description,
        experience_years
    ]);

    return result.rows[0];
};

// Get services offered by provider
export const getProviderServices = async (providerId) => {
    const result = await pool.query(`
        SELECT ps.*, s.service_name, s.base_price
        FROM provider_services ps
        JOIN services s
        ON ps.service_id = s.service_id
        WHERE ps.provider_id = $1
        ORDER BY ps.provider_service_id ASC
    `, [providerId]);

    return result.rows;
};

// Update provider service
export const updateProviderService = async (
    providerId,
    providerServiceId,
    data
) => {
    const {
        price,
        description,
        experience_years,
        availability
    } = data;

    const result = await pool.query(`
        UPDATE provider_services
        SET price = $1,
            description = $2,
            experience_years = $3,
            availability = $4,
            updated_at = CURRENT_TIMESTAMP
        WHERE provider_service_id = $5
        AND provider_id = $6
        RETURNING *
    `, [
        price,
        description,
        experience_years,
        availability,
        providerServiceId,
        providerId
    ]);

    return result.rows[0];
};

// Deactivate provider service
export const deleteProviderService = async (
    providerId,
    providerServiceId
) => {
    const result = await pool.query(`
        UPDATE provider_services
        SET availability = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE provider_service_id = $1
        AND provider_id = $2
        RETURNING *
    `, [providerServiceId, providerId]);

    return result.rows[0];
};