import pool from "../config/db.js";

async function findUserByEmail(email) {
	const result = await pool.query("SELECT * FROM users WHERE email = $1 LIMIT 1;", [email]);
	return result.rows[0];
}

async function findUserByGoogleID(googleID) {
	const result = await pool.query("SELECT * FROM users WHERE google_id = $1 LIMIT 1;", [googleID]);
	return result.rows[0];
}

async function createUser(email, hashedPassword, displayName, googleID) {
	const result = await pool.query(`
	INSERT INTO users (email, hashed_password, display_name, google_id)
	VALUES ($1, $2, $3, $4)
	RETURNING id, email, display_name, is_active, user_role
	`, [email, hashedPassword, displayName, googleID]);
	return result.rows[0];
}

async function updateAvatar(avatarUrl, userId) {
	const result = await pool.query(`
	UPDATE users SET
	avatar_url = $1
	where id = $2
	RETURNING id, email, display_name, is_active, user_role
	`, [avatarUrl, userId]);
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

export {
	findUserByEmail,
	createUser,
	updateRefreshToken,
	removeRefreshToken,
	getUserByRefreshToken,
	findUserByGoogleID,
	updateAvatar
};