import pool from "../config/db.js";

// ---------------------------------------------------------------------
// DASHBOARD: all the numbers in one round trip to the database
// ---------------------------------------------------------------------
export const getDashboardStats = async () => {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'customer')::int                       AS total_customers,
            (SELECT COUNT(*) FROM users WHERE role = 'provider')::int                       AS total_providers,
            (SELECT COUNT(*) FROM provider_profiles WHERE verification_status = 'pending')::int AS providers_waiting_approval,
            (SELECT COUNT(*) FROM bookings)::int                                            AS total_bookings,
            (SELECT COUNT(*) FROM bookings
               WHERE booking_date = (now() AT TIME ZONE 'Asia/Kolkata')::date)::int         AS bookings_today,
            (SELECT COALESCE(SUM(amount), 0) FROM payments
               WHERE payment_status = 'Successful')                                        AS revenue_collected,
            (SELECT COALESCE(SUM(amount), 0) FROM payments
               WHERE payment_status = 'Refunded')                                          AS revenue_refunded,
            (SELECT COALESCE(SUM(total_amount), 0) FROM bookings
               WHERE status NOT IN ('Rejected', 'Cancelled'))                               AS total_booking_value,
            (SELECT COUNT(*) FROM complaints WHERE status IN ('Pending', 'In Progress'))::int AS open_complaints
    `);

    // { "Pending": 3, "Completed": 5, ... } with every status present
    const byStatus = await pool.query(`SELECT status, COUNT(*)::int AS count FROM bookings GROUP BY status`);
    const bookings_by_status = { Pending: 0, Accepted: 0, "In Progress": 0, Completed: 0, Rejected: 0, Cancelled: 0 };
    byStatus.rows.forEach((row) => { bookings_by_status[row.status] = row.count; });

    const popular = await pool.query(`
        SELECT s.service_id, s.service_name, COUNT(b.booking_id)::int AS bookings
        FROM services s JOIN bookings b ON b.service_id = s.service_id
        GROUP BY s.service_id, s.service_name
        ORDER BY bookings DESC, s.service_name
        LIMIT 5`);

    return { ...result.rows[0], bookings_by_status, top_services: popular.rows };
};

// ---------------------------------------------------------------------
// USERS
// ---------------------------------------------------------------------
const USER_COLUMNS = `user_id, full_name, email, phone, role, city, avatar_url, is_active, created_at`;

export const findUsers = async ({ role, search, isActive, limit, offset }) => {
    const where = `
        WHERE ($1::text IS NULL OR role = $1)
          AND ($2::text IS NULL OR full_name ILIKE '%' || $2 || '%'
                                OR email ILIKE '%' || $2 || '%'
                                OR phone ILIKE '%' || $2 || '%')
          AND ($3::boolean IS NULL OR is_active = $3)`;
    const params = [role ?? null, search ?? null, isActive ?? null];
    const result = await pool.query(
        `SELECT ${USER_COLUMNS} FROM users ${where}
         ORDER BY created_at DESC LIMIT $4 OFFSET $5`,
        [...params, limit, offset]
    );
    const total = await pool.query(`SELECT COUNT(*)::int AS total FROM users ${where}`, params);
    return { users: result.rows, total: total.rows[0].total };
};

export const findUserById = async (userId) => {
    const result = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE user_id = $1`, [userId]);
    return result.rows[0];
};

export const setUserActive = async (userId, isActive) => {
    const result = await pool.query(
        `UPDATE users SET is_active = $2 WHERE user_id = $1 RETURNING ${USER_COLUMNS}`,
        [userId, isActive]
    );
    // A deactivated provider also stops getting new jobs
    if (!isActive) {
        await pool.query(`UPDATE provider_profiles SET is_available = false WHERE user_id = $1`, [userId]);
    }
    return result.rows[0];
};

// ---------------------------------------------------------------------
// PROVIDERS
// ---------------------------------------------------------------------
const PROVIDER_VIEW = `
    SELECT
        pp.*,
        u.full_name, u.email, u.phone, u.is_active, u.avatar_url,
        (SELECT COUNT(*) FROM provider_services ps WHERE ps.provider_id = pp.provider_id)::int AS services_offered,
        (SELECT COUNT(*) FROM bookings b
           WHERE b.provider_id = pp.provider_id AND b.status = 'Completed')::int             AS jobs_completed
    FROM provider_profiles pp
    JOIN users u ON u.user_id = pp.user_id
`;

export const findProviders = async ({ verificationStatus, limit, offset }) => {
    const where = `WHERE ($1::text IS NULL OR pp.verification_status = $1)`;
    const result = await pool.query(
        `${PROVIDER_VIEW} ${where}
         ORDER BY CASE pp.verification_status WHEN 'pending' THEN 0 ELSE 1 END, pp.created_at
         LIMIT $2 OFFSET $3`,
        [verificationStatus ?? null, limit, offset]
    );
    const total = await pool.query(
        `SELECT COUNT(*)::int AS total FROM provider_profiles pp ${where}`,
        [verificationStatus ?? null]
    );
    return { providers: result.rows, total: total.rows[0].total };
};

export const setProviderVerification = async (providerId, status) => {
    const result = await pool.query(
        `UPDATE provider_profiles SET verification_status = $2
         WHERE provider_id = $1 RETURNING provider_id`,
        [providerId, status]
    );
    if (!result.rows[0]) return undefined;
    const provider = await pool.query(`${PROVIDER_VIEW} WHERE pp.provider_id = $1`, [providerId]);
    return provider.rows[0];
};

// ---------------------------------------------------------------------
// SERVICES (admin sees inactive ones too)
// ---------------------------------------------------------------------
const SERVICE_VIEW = `
    SELECT s.*, c.category_name, c.slug AS category_slug,
           (SELECT COUNT(*) FROM bookings b WHERE b.service_id = s.service_id)::int AS total_bookings
    FROM services s
    JOIN service_categories c ON c.category_id = s.category_id
`;

export const findServicesForAdmin = async ({ categorySlug, isActive }) => {
    const result = await pool.query(
        `${SERVICE_VIEW}
         WHERE ($1::text IS NULL OR c.slug = $1)
           AND ($2::boolean IS NULL OR s.is_active = $2)
         ORDER BY c.category_name, s.service_name`,
        [categorySlug ?? null, isActive ?? null]
    );
    return result.rows;
};

export const findServiceForAdmin = async (serviceId) => {
    const result = await pool.query(`${SERVICE_VIEW} WHERE s.service_id = $1`, [serviceId]);
    return result.rows[0];
};

export const findCategory = async ({ categoryId, categorySlug }) => {
    const result = await pool.query(
        `SELECT * FROM service_categories WHERE category_id = $1 OR slug = $2 LIMIT 1`,
        [categoryId ?? null, categorySlug ?? null]
    );
    return result.rows[0];
};

const SERVICE_FIELDS = ["category_id", "service_name", "slug", "subcategory_slug", "description",
    "image_url", "base_price", "min_duration_mins", "max_duration_mins", "is_active"];

export const createService = async (data) => {
    const fields = SERVICE_FIELDS.filter((key) => data[key] !== undefined);
    const result = await pool.query(
        `INSERT INTO services (${fields.join(", ")})
         VALUES (${fields.map((_, i) => `$${i + 1}`).join(", ")})
         RETURNING service_id`,
        fields.map((key) => data[key])
    );
    return findServiceForAdmin(result.rows[0].service_id);
};

export const updateService = async (serviceId, changes) => {
    const fields = SERVICE_FIELDS.filter((key) => changes[key] !== undefined);
    if (fields.length === 0) return findServiceForAdmin(serviceId);
    const result = await pool.query(
        `UPDATE services SET ${fields.map((key, i) => `${key} = $${i + 2}`).join(", ")}
         WHERE service_id = $1 RETURNING service_id`,
        [serviceId, ...fields.map((key) => changes[key])]
    );
    return result.rows[0] && findServiceForAdmin(serviceId);
};
