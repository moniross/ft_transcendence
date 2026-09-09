import pool from "../config/db.js";

const ADMIN_USER_COLUMNS = `id, intra_id, email, display_name, avatar_url, bio, user_lang, user_role,
is_active, created_at, updated_at`;

async function adminFetchAllUsers(limit, offset) {
	const result = await pool.query(
		`SELECT ${ADMIN_USER_COLUMNS} FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2;`,
		[limit, offset]);
	return result.rows;
}

async function adminFetchUserById(id) {
	const result = await pool.query(
		`SELECT ${ADMIN_USER_COLUMNS} FROM users WHERE id = $1;`,
		[id]
	);
	return result.rows[0];
}

export { adminFetchAllUsers, adminFetchUserById };