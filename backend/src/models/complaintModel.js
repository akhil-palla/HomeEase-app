import pool from "../config/db.js";

const COMPLAINT_VIEW = `
    SELECT
        c.*,
        u.full_name AS user_name,
        u.email     AS user_email,
        u.role      AS user_role,
        CASE WHEN c.booking_id IS NULL THEN NULL
             ELSE 'HE-' || (c.booking_id + 1000) END AS booking_code,
        s.service_name
    FROM complaints c
    JOIN users u         ON u.user_id = c.user_id
    LEFT JOIN services s ON s.service_id = c.service_id
`;

export const createComplaint = async (data) => {
    const result = await pool.query(
        `INSERT INTO complaints (user_id, booking_id, service_id, subject, description, complaint_type, priority)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING complaint_id`,
        [data.user_id, data.booking_id ?? null, data.service_id ?? null, data.subject,
         data.description, data.complaint_type ?? null, data.priority ?? "Medium"]
    );
    return findComplaintById(result.rows[0].complaint_id);
};

export const findComplaintById = async (complaintId) => {
    const result = await pool.query(`${COMPLAINT_VIEW} WHERE c.complaint_id = $1`, [complaintId]);
    return result.rows[0];
};

export const findComplaintsByUser = async (userId) => {
    const result = await pool.query(
        `${COMPLAINT_VIEW} WHERE c.user_id = $1 ORDER BY c.created_at DESC`,
        [userId]
    );
    return result.rows;
};

// Admin list: open ones (Pending / In Progress) before closed ones,
// and among those the High priority ones first, then oldest-waiting first
export const findAllComplaints = async ({ status, priority, limit, offset }) => {
    const where = `WHERE ($1::text IS NULL OR c.status = $1)
                     AND ($2::text IS NULL OR c.priority = $2)`;
    const result = await pool.query(
        `${COMPLAINT_VIEW}
         ${where}
         ORDER BY
             CASE WHEN c.status IN ('Pending', 'In Progress') THEN 0 ELSE 1 END,
             CASE c.priority WHEN 'High' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END,
             c.created_at
         LIMIT $3 OFFSET $4`,
        [status ?? null, priority ?? null, limit, offset]
    );
    const total = await pool.query(
        `SELECT COUNT(*)::int AS total FROM complaints c ${where}`,
        [status ?? null, priority ?? null]
    );
    return { complaints: result.rows, total: total.rows[0].total };
};

// Admin update: only the fields that were sent
const ADMIN_EDITABLE = ["status", "priority", "admin_response"];

export const updateComplaint = async (complaintId, changes) => {
    const fields = ADMIN_EDITABLE.filter((key) => changes[key] !== undefined);
    const setClause = fields.map((key, i) => `${key} = $${i + 2}`).join(", ");
    const result = await pool.query(
        `UPDATE complaints SET ${setClause} WHERE complaint_id = $1 RETURNING complaint_id`,
        [complaintId, ...fields.map((key) => changes[key])]
    );
    return result.rows[0] && findComplaintById(complaintId);
};

// All admin user ids, so a new complaint can notify them
export const findAdminIds = async () => {
    const result = await pool.query(`SELECT user_id FROM users WHERE role = 'admin' AND is_active`);
    return result.rows.map((row) => row.user_id);
};
