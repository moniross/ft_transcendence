import pool from "../config/db.js";

async function findUserByEmail(email) {
	const result = await pool.query("SELECT * FROM users WHERE email = $1 LIMIT 1;", [email]);
	return result.rows[0];
}

async function createUser(email, hashedPassword, displayName) {
	const result = await pool.query(`
	INSERT INTO users (email, hashed_password, display_name)
	VALUES ($1, $2, $3)
	RETURNING id, email, display_name
	`, [email, hashedPassword, displayName]);
	return result.rows[0];
}

async function updateRefreshToken(refreshToken, userId) {
	await pool.query(
		"UPDATE users SET refresh_token = $1 WHERE id = $2",
		[refreshToken, userId]
	);
}


async function removeRefreshToken(refreshToken) {
	await pool.query(
		"UPDATE users SET refresh_token = NULL WHERE refresh_token = $1",
		[refreshToken]
	);
}

async function getUserByRefreshToken(refreshToken) {
	const result = await pool.query(
		`SELECT id, is_active, email, user_role FROM users WHERE refresh_token = $1;`,
		[refreshToken]
	);
	return result.rows[0];
}

export {findUserByEmail, createUser, updateRefreshToken, removeRefreshToken, getUserByRefreshToken};