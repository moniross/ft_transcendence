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
	LEFT JOIN users ON events.organizer_id = users.id;`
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


export {fetchAllEvents, fetchEventById, createEventRecord};
