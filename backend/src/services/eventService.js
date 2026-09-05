import pool from "../config/db.js";

async function fetchAllEvents() {
	const result = await pool.query(
		"SELECT * from events;"
	);
	return result.rows;
}

async function fetchEventById(id) {
	const result = await pool.query(
		"SELECT * from events WHERE id = $1;", [id]
	);
	return result.rows[0];
}


export {fetchAllEvents, fetchEventById};
