import { pool } from "../config/database.js";

// Get all todos belonging to a user
export async function findAllByUser(userId) {
    const result = await pool.query(
        `SELECT id, task, completed
         FROM todos
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
    );

    return result.rows;
}

// Get one todo belonging to a user
export async function findById(id, userId) {
    const result = await pool.query(
        `SELECT id, task, completed
         FROM todos
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );

    return result.rows[0] ?? null;
}

// Create a todo
export async function create({ userId, task }) {
    const result = await pool.query(
        `INSERT INTO todos (user_id, task)
         VALUES ($1, $2)
         RETURNING id, task, completed`,
        [userId, task]
    );

    return result.rows[0];
}

// Update a user's todo
export async function update({ id, userId, task, completed }) {
    const result = await pool.query(
        `UPDATE todos
         SET task = COALESCE($3, task),
             completed = COALESCE($4, completed),
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, task, completed`,
        [id, userId, task ?? null, completed ?? null]
    );

    return result.rows[0] ?? null;
}

// Delete a user's todo
export async function remove(id, userId) {
    const result = await pool.query(
        `DELETE FROM todos
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [id, userId]
    );

    return result.rowCount > 0;
}

// Get all todos (for admin use)
export async function findAll() {
    const result = await pool.query(
        `SELECT id, user_id AS "userId", task, completed
         FROM todos
         ORDER BY created_at DESC`
    );

    return result.rows;
}