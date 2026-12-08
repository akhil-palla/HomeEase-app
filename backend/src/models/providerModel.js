import pool from "../config/db.js";

// Create provider profile
// city matters: bookings only show a provider the jobs in their own city
export const createProviderProfile = async (userId, data) => {
    const {
        specialty = null,
        qualification = null,
        experience_years = 0,
        city
    } = data;

    const result = await pool.query(`
        INSERT INTO provider_profiles (
            user_id,
            specialty,
            qualification,
            experience_years,
            city
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [
        userId,
        specialty,
        qualification,
        experience_years,
        city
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

// Get provider by provider ID (public details: no email / phone)
export const getProviderById = async (providerId) => {
    const result = await pool.query(`
        SELECT
            p.provider_id,
            u.full_name,
            u.avatar_url,
            u.is_active AS user_is_active,
            p.specialty,
            p.qualification,
            p.experience_years,
            p.city,
            p.is_available,
            p.verification_status
        FROM provider_profiles p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.provider_id = $1
    `, [providerId]);

    return result.rows[0];
};

// Get all approved, available providers (optional city filter)
// The schema's verification values are pending / approved / rejected
export const getAllProviders = async ({ city } = {}) => {
    const result = await pool.query(`
        SELECT
            p.provider_id,
            u.full_name,
            u.avatar_url,
            p.specialty,
            p.experience_years,
            p.qualification,
            p.city,
            p.is_available,
            p.verification_status
        FROM provider_profiles p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.verification_status = 'approved'
        AND p.is_available = true
        AND u.is_active = true
        AND u.role = 'provider'
        AND ($1::text IS NULL OR p.city = $1)
        ORDER BY p.provider_id ASC
    `, [city ?? null]);

    return result.rows;
};

// Update provider profile: only the fields that were sent change
const PROFILE_FIELDS = ["specialty", "qualification", "experience_years", "city", "is_available"];

export const updateProviderProfile = async (userId, data) => {
    const fields = PROFILE_FIELDS.filter((field) => data[field] !== undefined);

    if (fields.length > 0) {
        const setClause = fields.map((field, i) => `${field} = $${i + 2}`).join(", ");
        await pool.query(`
            UPDATE provider_profiles
            SET ${setClause}
            WHERE user_id = $1
        `, [userId, ...fields.map((field) => data[field])]);
    }

    return getProviderByUserId(userId);
};

// Add service offered by provider
export const addProviderService = async (providerId, data) => {
    const {
        service_id,
        price = null,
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
        SELECT ps.*, s.service_name, s.slug, s.base_price, s.is_active AS service_is_active
        FROM provider_services ps
        JOIN services s
        ON ps.service_id = s.service_id
        WHERE ps.provider_id = $1
        ORDER BY ps.provider_service_id ASC
    `, [providerId]);

    return result.rows;
};

// Update provider service: only the fields that were sent change
const PROVIDER_SERVICE_FIELDS = ["price", "description", "experience_years"];

export const updateProviderService = async (
    providerId,
    providerServiceId,
    data
) => {
    const fields = PROVIDER_SERVICE_FIELDS.filter((field) => data[field] !== undefined);

    if (fields.length === 0) {
        const result = await pool.query(`
            SELECT * FROM provider_services
            WHERE provider_service_id = $1 AND provider_id = $2
        `, [providerServiceId, providerId]);
        return result.rows[0];
    }

    const setClause = fields.map((field, i) => `${field} = $${i + 3}`).join(", ");

    const result = await pool.query(`
        UPDATE provider_services
        SET ${setClause}
        WHERE provider_service_id = $1
        AND provider_id = $2
        RETURNING *
    `, [providerServiceId, providerId, ...fields.map((field) => data[field])]);

    return result.rows[0];
};

// Stop offering a service.
// provider_services has no on/off column, so the row is removed.
// Bookings point at services, not at this table, so no history is lost.
export const deleteProviderService = async (
    providerId,
    providerServiceId
) => {
    const result = await pool.query(`
        DELETE FROM provider_services
        WHERE provider_service_id = $1
        AND provider_id = $2
        RETURNING *
    `, [providerServiceId, providerId]);

    return result.rows[0];
};
