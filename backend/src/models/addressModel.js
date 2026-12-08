import pool from "../config/db.js";

// Every address a user has, default first
export const findAddressesByUser = async (userId) => {
    const result = await pool.query(
        `SELECT * FROM addresses
         WHERE user_id = $1
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
    );
    return result.rows;
};

// One address, only if it belongs to this user
export const findUserAddress = async (addressId, userId) => {
    const result = await pool.query(
        `SELECT * FROM addresses WHERE address_id = $1 AND user_id = $2`,
        [addressId, userId]
    );
    return result.rows[0];
};

const countAddresses = async (client, userId) => {
    const result = await client.query(
        `SELECT COUNT(*)::int AS total FROM addresses WHERE user_id = $1`,
        [userId]
    );
    return result.rows[0].total;
};

// The database allows only ONE default address per user. So "make this the
// default" is two steps: clear the old default, then set the new one.
// A transaction makes both steps happen together, or neither.
const clearDefault = (client, userId) =>
    client.query(`UPDATE addresses SET is_default = false WHERE user_id = $1 AND is_default`, [userId]);

export const createAddress = async (userId, data) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // A user's first address is always their default
        const isFirst = (await countAddresses(client, userId)) === 0;
        const makeDefault = isFirst || data.is_default === true;
        if (makeDefault) {
            await clearDefault(client, userId);
        }

        const result = await client.query(
            `INSERT INTO addresses
                (user_id, house_no, street, landmark, city, state, pincode, is_default)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [userId, data.house_no ?? null, data.street ?? null, data.landmark ?? null,
             data.city, data.state ?? null, data.pincode ?? null, makeDefault]
        );

        await client.query("COMMIT");
        return result.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// Change only the fields that were sent
const EDITABLE = ["house_no", "street", "landmark", "city", "state", "pincode"];

export const updateAddress = async (addressId, userId, changes) => {
    const fields = EDITABLE.filter((key) => changes[key] !== undefined);
    if (fields.length === 0) {
        return findUserAddress(addressId, userId);
    }

    // Builds e.g.  "street = $3, city = $4"
    const setClause = fields.map((key, i) => `${key} = $${i + 3}`).join(", ");
    const result = await pool.query(
        `UPDATE addresses SET ${setClause}
         WHERE address_id = $1 AND user_id = $2
         RETURNING *`,
        [addressId, userId, ...fields.map((key) => changes[key])]
    );
    return result.rows[0];
};

export const setDefaultAddress = async (addressId, userId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const exists = await client.query(
            `SELECT 1 FROM addresses WHERE address_id = $1 AND user_id = $2`,
            [addressId, userId]
        );
        if (exists.rowCount === 0) {
            await client.query("ROLLBACK");
            return undefined;
        }
        await clearDefault(client, userId);
        const result = await client.query(
            `UPDATE addresses SET is_default = true WHERE address_id = $1 RETURNING *`,
            [addressId]
        );
        await client.query("COMMIT");
        return result.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

// Delete. If it was the default, the newest remaining address becomes default.
// Old bookings keep their copied address_text, so nothing is lost.
export const deleteAddress = async (addressId, userId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const deleted = await client.query(
            `DELETE FROM addresses WHERE address_id = $1 AND user_id = $2 RETURNING *`,
            [addressId, userId]
        );
        if (deleted.rowCount === 0) {
            await client.query("ROLLBACK");
            return undefined;
        }
        if (deleted.rows[0].is_default) {
            await client.query(
                `UPDATE addresses SET is_default = true
                 WHERE address_id = (
                     SELECT address_id FROM addresses WHERE user_id = $1
                     ORDER BY created_at DESC LIMIT 1
                 )`,
                [userId]
            );
        }
        await client.query("COMMIT");
        return deleted.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
