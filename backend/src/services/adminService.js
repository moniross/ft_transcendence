import pool from "../config/db.js";

const ADMIN_USER_COLUMNS = `id, intra_id, email, display_name, avatar_url, bio, user_lang, user_role,
is_active, created_at, updated_at`;


async function adminFetchAllUsers({ page, limit, role, search }) {
	const offset = (page - 1) * limit;
	const conditions = [];
	const values = [];

	if (role) {
		values.push(role);
		conditions.push(`user_role = $${values.length}`);
	}
	if (search) {
		values.push(`%${search}%`);
		conditions.push(`display_name ILIKE $${values.length}`);
	}
	let WhereClause = "";
	if (conditions.length > 0) {
		WhereClause = `WHERE ${conditions.join(" AND ")}`;
	}
	const countValue = [...values];
	values.push(limit);
	const limitPlaceholder = `$${values.length}`;

	values.push(offset);
	const offsetPlaceholder = `$${values.length}`;

	const query = `SELECT ${ADMIN_USER_COLUMNS} FROM users ${WhereClause} ORDER BY created_at DESC LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder};`;
	const result = await pool.query(query, values);
	const countResult = await pool.query(`SELECT COUNT(*) FROM users ${WhereClause};`, countValue);
	const total = parseInt(countResult.rows[0].count, 10);
	return { users: result.rows, totalUsers: total };
}

async function adminFetchUserById(id) {
	const result = await pool.query(
		`SELECT ${ADMIN_USER_COLUMNS},
		(SELECT COUNT(*) FROM events WHERE organizer_id = $1) AS total_events_created
		FROM users WHERE id = $1;`,
		[id]
	);
	return result.rows[0];
}

async function updateUserRole(id, role) {
	const result = await pool.query(
		`UPDATE users
		SET user_role = $1, updated_at = CURRENT_TIMESTAMP
		WHERE id = $2
		RETURNING ${ADMIN_USER_COLUMNS};`,
		[role, id]
	);
	return result.rows[0];
}

async function updateUserStatus(id, status) {
	let result;
	if (status == false) {
		result = await pool.query(
			`UPDATE users
			SET is_active = $1, updated_at = CURRENT_TIMESTAMP, refresh_token = NULL
			WHERE id = $2
			RETURNING ${ADMIN_USER_COLUMNS};`,
			[status, id]
		);
	}
	else {
		result = await pool.query(
			`UPDATE users
			SET is_active = $1, updated_at = CURRENT_TIMESTAMP
			WHERE id = $2
			RETURNING ${ADMIN_USER_COLUMNS};`,
			[status, id]
		);
	}
	return result.rows[0];
}

export { adminFetchAllUsers, adminFetchUserById, updateUserRole, updateUserStatus};