import pool from "../config/db.js";

// Every booking we send to the frontend has the same shape:
// the booking row + readable names + the "HE-1001" style code.
const BOOKING_VIEW = `
    SELECT
        b.*,
        'HE-' || (b.booking_id + 1000)  AS booking_code,
        s.service_name,
        s.slug                          AS service_slug,
        s.image_url                     AS service_image,
        c.full_name                     AS customer_name,
        c.email                         AS customer_email,
        pu.full_name                    AS provider_name,
        pu.phone                        AS provider_phone,
        pp.user_id                      AS provider_user_id,
        COALESCE(pay.payment_status, 'Pending') AS payment_status
    FROM bookings b
    JOIN services s            ON s.service_id = b.service_id
    JOIN users c               ON c.user_id = b.user_id
    LEFT JOIN provider_profiles pp ON pp.provider_id = b.provider_id
    LEFT JOIN users pu         ON pu.user_id = pp.user_id
    -- the latest payment attempt decides what the UI shows (Pending / Successful / Refunded ...)
    LEFT JOIN LATERAL (
        SELECT payment_status FROM payments p
        WHERE p.booking_id = b.booking_id
        ORDER BY p.payment_date DESC, p.payment_id DESC
        LIMIT 1
    ) pay ON true
`;

// ---------------------------------------------------------------------
// Lookups used while creating a booking
// ---------------------------------------------------------------------

// Find an active service by its id OR its slug (the frontend uses slugs)
export const findActiveService = async ({ serviceId, serviceSlug }) => {
    const result = await pool.query(
        `SELECT service_id, service_name, slug, base_price, max_duration_mins
         FROM services
         WHERE is_active = true
           AND (service_id = $1 OR slug = $2)
         LIMIT 1`,
        [serviceId ?? null, serviceSlug ?? null]
    );
    return result.rows[0];
};

// A saved address, only if it belongs to this user
export const findAddressOfUser = async (addressId, userId) => {
    const result = await pool.query(
        `SELECT * FROM addresses WHERE address_id = $1 AND user_id = $2`,
        [addressId, userId]
    );
    return result.rows[0];
};

// Insert a booking. Price and times must already be worked out by the controller.
export const createBooking = async (data) => {
    const result = await pool.query(
        `INSERT INTO bookings
            (user_id, service_id, address_id, contact_name, contact_phone,
             address_text, city, booking_date, start_time, end_time,
             total_amount, special_instructions)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING booking_id`,
        [
            data.user_id,
            data.service_id,
            data.address_id ?? null,
            data.contact_name,
            data.contact_phone,
            data.address_text,
            data.city,
            data.booking_date,
            data.start_time,
            data.end_time,
            data.total_amount,
            data.special_instructions ?? null
        ]
    );
    return findBookingById(result.rows[0].booking_id);
};

// ---------------------------------------------------------------------
// Reading bookings
// ---------------------------------------------------------------------

export const findBookingById = async (bookingId) => {
    const result = await pool.query(
        `${BOOKING_VIEW} WHERE b.booking_id = $1`,
        [bookingId]
    );
    return result.rows[0];
};

// Customer: my bookings, newest first (optional status filter)
export const findBookingsByCustomer = async (userId, status) => {
    const result = await pool.query(
        `${BOOKING_VIEW}
         WHERE b.user_id = $1
           AND ($2::text IS NULL OR b.status = $2)
         ORDER BY b.created_at DESC`,
        [userId, status ?? null]
    );
    return result.rows;
};

// Provider: jobs assigned to me (optional status filter)
export const findBookingsByProvider = async (providerId, status) => {
    const result = await pool.query(
        `${BOOKING_VIEW}
         WHERE b.provider_id = $1
           AND ($2::text IS NULL OR b.status = $2)
         ORDER BY b.booking_date, b.start_time`,
        [providerId, status ?? null]
    );
    return result.rows;
};

// Provider: open jobs I could take
//  - still Pending and nobody has taken it
//  - in my city
//  - for a service I offer
//  - not in the past
export const findOpenBookingsForProvider = async (provider) => {
    const result = await pool.query(
        `${BOOKING_VIEW}
         WHERE b.status = 'Pending'
           AND b.provider_id IS NULL
           AND b.city = $2
           AND b.booking_date >= (now() AT TIME ZONE 'Asia/Kolkata')::date
           AND EXISTS (
               SELECT 1 FROM provider_services ps
               WHERE ps.provider_id = $1 AND ps.service_id = b.service_id
           )
         ORDER BY b.booking_date, b.start_time`,
        [provider.provider_id, provider.city]
    );
    return result.rows;
};

// ---------------------------------------------------------------------
// Providers
// ---------------------------------------------------------------------

export const findProviderByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT provider_id, user_id, city, is_available, verification_status
         FROM provider_profiles WHERE user_id = $1`,
        [userId]
    );
    return result.rows[0];
};

export const providerOffersService = async (providerId, serviceId) => {
    const result = await pool.query(
        `SELECT 1 FROM provider_services WHERE provider_id = $1 AND service_id = $2`,
        [providerId, serviceId]
    );
    return result.rowCount > 0;
};

// ---------------------------------------------------------------------
// Changing status
// Each UPDATE checks the CURRENT status in its WHERE clause, so if two
// providers press "Accept" at the same moment only one of them wins.
// They return the updated booking, or undefined if nothing changed.
// ---------------------------------------------------------------------

// Provider takes (Accepted) or turns down (Rejected) an open job
export const decideOpenBooking = async (bookingId, providerId, newStatus) => {
    const result = await pool.query(
        `UPDATE bookings
         SET provider_id = $2, status = $3
         WHERE booking_id = $1
           AND status = 'Pending'
           AND provider_id IS NULL
         RETURNING booking_id`,
        [bookingId, providerId, newStatus]
    );
    return result.rows[0] && findBookingById(bookingId);
};

// Assigned provider moves the job forward (Accepted -> In Progress -> Completed)
export const moveProviderBooking = async (bookingId, providerId, fromStatus, toStatus) => {
    const result = await pool.query(
        `UPDATE bookings
         SET status = $4
         WHERE booking_id = $1
           AND provider_id = $2
           AND status = $3
         RETURNING booking_id`,
        [bookingId, providerId, fromStatus, toStatus]
    );
    return result.rows[0] && findBookingById(bookingId);
};

// Customer cancels their own booking while it is Pending or Accepted
export const cancelCustomerBooking = async (bookingId, userId, reason) => {
    const result = await pool.query(
        `UPDATE bookings
         SET status = 'Cancelled', cancel_reason = $3
         WHERE booking_id = $1
           AND user_id = $2
           AND status IN ('Pending', 'Accepted')
         RETURNING booking_id`,
        [bookingId, userId, reason ?? null]
    );
    return result.rows[0] && findBookingById(bookingId);
};

// ---------------------------------------------------------------------
// Admin: every booking, with filters and paging
// ---------------------------------------------------------------------
export const findAllBookings = async ({ status, city, from, to, search, limit, offset }) => {
    const where = `
        WHERE ($1::text IS NULL OR b.status = $1)
          AND ($2::text IS NULL OR b.city = $2)
          AND ($3::date IS NULL OR b.booking_date >= $3)
          AND ($4::date IS NULL OR b.booking_date <= $4)
          AND ($5::text IS NULL
               OR c.full_name ILIKE '%' || $5 || '%'
               OR c.email     ILIKE '%' || $5 || '%'
               OR s.service_name ILIKE '%' || $5 || '%'
               OR ('HE-' || (b.booking_id + 1000)) ILIKE $5)`;
    const params = [status ?? null, city ?? null, from ?? null, to ?? null, search ?? null];

    const result = await pool.query(
        `${BOOKING_VIEW} ${where}
         ORDER BY b.booking_date DESC, b.start_time DESC
         LIMIT $6 OFFSET $7`,
        [...params, limit, offset]
    );
    const total = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM bookings b
         JOIN services s ON s.service_id = b.service_id
         JOIN users c    ON c.user_id = b.user_id
         ${where}`,
        params
    );
    return { bookings: result.rows, total: total.rows[0].total };
};
