import pool from "../config/db.js";

async function fetchAllEvents() {
	const result = await pool.query(
	`SELECT
	events.id,
	events.title,
	events.event_desc,
	events.cover_image,
	events.event_date,
	events.event_location,
	events.price,
	events.is_published,
	categories.categorie_name,
	users.display_name AS organizer_name,
	users.avatar_url AS organizer_avatar,
	users.email AS organizer_email
	FROM events
	LEFT JOIN categories ON events.category_id = categories.id
	LEFT JOIN users ON events.organizer_id = users.id
	WHERE events.is_published = TRUE AND events.event_status = 'published';`
	);
	return result.rows;
}

async function fetchEventById(id) {
	const result = await pool.query(
		`SELECT
		events.id,
		events.title,
		events.event_desc,
		events.cover_image,
		events.event_date,
		events.event_location,
		events.price,
		events.is_published,
		events.event_status,
		events.organizer_id,
		categories.categorie_name,
		users.display_name AS organizer_name,
		users.avatar_url AS organizer_avatar,
		users.email AS organizer_email
		FROM events
		LEFT JOIN categories ON events.category_id = categories.id
		LEFT JOIN users ON events.organizer_id = users.id
		WHERE events.id = $1;`, [id]
	);
	return result.rows[0];
}

async function createEventRecord({
	title,
	eventDesc = null,
	coverImage = null,
	eventDate,
	eventLocation,
	eventCapacity,
	price = 0.00,
	isPublished = false,
	categoryId = null,
	organizerId
}) {
	const result = await pool.query(
		`INSERT INTO events (
			title, event_desc, cover_image, event_date, 
			event_location, event_capacity, price, 
			is_published, category_id, organizer_id
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING *;`,
		[
			title, eventDesc, coverImage, eventDate,
			eventLocation, eventCapacity, price,
			isPublished, categoryId, organizerId
		]
	);
	return result.rows[0];
}

function buildUpdateEventQuery(id, data) {
	const COLUMN_MAP = {
		title: "title",
		eventDesc: "event_desc",
		coverImage: "cover_image",
		eventDate: "event_date",
		eventLocation: "event_location",
		eventCapacity: "event_capacity",
		price: "price",
		isPublished: "is_published",
		categoryId: "category_id"
	};
	const keys = Object.keys(data);
	const setClause = keys.map((key, index) => {
		const column = COLUMN_MAP[key];
		return `${column} = $${index + 1}`;
	});
	setClause.push("updated_at = CURRENT_TIMESTAMP");
	const setSql = setClause.join(", ");
	const idPlaceholder = `$${keys.length + 1}`;
	const query = `UPDATE events SET ${setSql} WHERE id = ${idPlaceholder} RETURNING *;`;
	const values = [...Object.values(data), id];
	return { query, values };
}

async function updateEventRecord(query, values) {
	const result = await pool.query(query, values);
	return result.rows[0];
}

async function deleteEventRecord(id) {
	const result = await pool.query(
		"DELETE FROM events WHERE id = $1 RETURNING id;",
		[id]
	);
	return result.rows[0];
}

async function submitEventRecord(id) {
	const result = await pool.query(
		`UPDATE events
		SET event_status = 'pending',
		updated_at = CURRENT_TIMESTAMP
		WHERE id = $1 AND event_status IN ('draft', 'rejected')
		RETURNING *;
		`, [id]);
	return result.rows[0];
}

async function publishEventRecord(id) {
	const result = await pool.query(
		`UPDATE events
		SET event_status = 'published',
		is_published = true,
		updated_at = CURRENT_TIMESTAMP
		WHERE id = $1 AND event_status = 'approved'
		RETURNING *;
		`, [id]);
	return result.rows[0];
}

async function unpublishEventRecord(id) {
	const result = await pool.query(
		`UPDATE events
		SET event_status = 'draft',
		is_published = false,
		updated_at = CURRENT_TIMESTAMP
		WHERE id = $1 AND event_status = 'published'
		RETURNING *;
		`, [id]);
	return result.rows[0];
}

async function autoCompleteEvent() {
	const result = await pool.query(
		`UPDATE events
		SET event_status = 'completed',
		is_published = false,
		updated_at = CURRENT_TIMESTAMP
		WHERE event_status = 'published' AND event_date::date < CURRENT_DATE
		RETURNING id;`
	);
	return result.rowCount;
}

export {
	fetchAllEvents,
	fetchEventById,
	createEventRecord,
	buildUpdateEventQuery,
	updateEventRecord,
	deleteEventRecord,
	submitEventRecord,
	publishEventRecord,
	unpublishEventRecord,
	autoCompleteEvent,
};
