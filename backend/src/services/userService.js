import pool from "../config/db";

const USER_COLUMNS = `id, intra_id, email, display_name, avatar_url, bio, user_lang, user_role,
created_at, updated_at`;

export async function fetchAllUsers() {
	const result = await pool.query(`SELECT ${USER_COLUMNS} FROM users`);
	return result.rows;
}

export async function fetchUserById(id) {
	const result = await pool.query(
		`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
		[id]
	);
	return result.rows[0];
}

export { fetchAllUsers, fetchUserById };