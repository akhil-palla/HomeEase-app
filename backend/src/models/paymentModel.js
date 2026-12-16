import pool from "../config/db.js";

const PAYMENT_VIEW = `
    SELECT
        p.*,
        'HE-' || (p.booking_id + 1000) AS booking_code,
        s.service_name,
        u.full_name AS customer_name,
        u.email     AS customer_email
    FROM payments p
    JOIN bookings b ON b.booking_id = p.booking_id
    JOIN services s ON s.service_id = b.service_id
    JOIN users u    ON u.user_id = p.user_id
`;

export const findPaymentById = async (paymentId) => {
    const result = await pool.query(`${PAYMENT_VIEW} WHERE p.payment_id = $1`, [paymentId]);
    return result.rows[0];
};

export const findSuccessfulPayment = async (bookingId) => {
    const result = await pool.query(
        `SELECT * FROM payments WHERE booking_id = $1 AND payment_status = 'Successful'`,
        [bookingId]
    );
    return result.rows[0];
};

// Record a payment. The database's unique index (one Successful payment per
// booking) is the final guard if two "Pay" clicks arrive at the same time.
export const createPayment = async ({ booking_id, user_id, amount, payment_method, payment_status, transaction_id }) => {
    const result = await pool.query(
        `INSERT INTO payments (booking_id, user_id, amount, payment_method, payment_status, transaction_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING payment_id`,
        [booking_id, user_id, amount, payment_method, payment_status, transaction_id]
    );
    return findPaymentById(result.rows[0].payment_id);
};

export const findPaymentsByUser = async (userId) => {
    const result = await pool.query(
        `${PAYMENT_VIEW} WHERE p.user_id = $1 ORDER BY p.payment_date DESC`,
        [userId]
    );
    return result.rows;
};

// Admin list with optional status filter and paging
export const findAllPayments = async ({ status, limit, offset }) => {
    const result = await pool.query(
        `${PAYMENT_VIEW}
         WHERE ($1::text IS NULL OR p.payment_status = $1)
         ORDER BY p.payment_date DESC
         LIMIT $2 OFFSET $3`,
        [status ?? null, limit, offset]
    );
    const total = await pool.query(
        `SELECT COUNT(*)::int AS total FROM payments WHERE ($1::text IS NULL OR payment_status = $1)`,
        [status ?? null]
    );
    return { payments: result.rows, total: total.rows[0].total };
};

// Successful -> Refunded (only once)
export const refundPayment = async (paymentId) => {
    const result = await pool.query(
        `UPDATE payments SET payment_status = 'Refunded'
         WHERE payment_id = $1 AND payment_status = 'Successful'
         RETURNING payment_id`,
        [paymentId]
    );
    return result.rows[0] && findPaymentById(paymentId);
};

// Used when a paid booking is cancelled: refund it automatically
export const refundBookingPayment = async (bookingId) => {
    const result = await pool.query(
        `UPDATE payments SET payment_status = 'Refunded'
         WHERE booking_id = $1 AND payment_status = 'Successful'
         RETURNING payment_id, amount`,
        [bookingId]
    );
    return result.rows[0];
};
