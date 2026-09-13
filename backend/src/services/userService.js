import pool from "../config/db.js";

const PUBLIC_USER_COLUMNS = `id, display_name, avatar_url, bio`;

const ME_USER_COLUMNS = `id, intra_id, email, display_name, avatar_url, bio, user_lang, user_role,
created_at, updated_at`;

async function fetchAllUsers() {
	const result = await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE is_active = TRUE`);
	return result.rows;
}

async function fetchUserById(id) {
	const result = await pool.query(
		`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1 AND is_active = TRUE`,
		[id]
	);
	return result.rows[0];
}

async function fetchMeById(id) {
	const result = await pool.query(
		`SELECT ${ME_USER_COLUMNS} FROM users WHERE id = $1`,
		[id]
	);
	return result.rows[0];
}

async function checkUserById(id) {
	const result = await pool.query(
		`SELECT id, is_active, user_role FROM users WHERE id = $1;`,
		[id]
	);
	return result.rows[0];
}

export { fetchAllUsers, fetchUserById, fetchMeById, checkUserById};