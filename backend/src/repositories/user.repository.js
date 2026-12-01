import { pool } from "../config/database.js";


export async function findByEmail(email) {
    const result = await pool.query(
        `SELECT id, email, password_hash as "passwordHash", role FROM users
         WHERE email = $1`,
        [email]
    );
    return result.rows[0] ?? null;
}

export async function findById(id) {
    const result = await pool.query(
        `SELECT id, email, password_hash as "passwordHash", role FROM users
         WHERE id = $1`,
        [id]
    );
    return result.rows[0] ?? null;
}

export async function createUser({ email, passwordHash }) {
    const result = await pool.query(
        `INSERT INTO users (email, password_hash, role, created_at) VALUES ($1, $2, $3, $4) RETURNING id, email, password_hash as "passwordHash", role`,
        [email, passwordHash, "user", new Date().toISOString()]
    );
    return result.rows[0] ?? null;
}
