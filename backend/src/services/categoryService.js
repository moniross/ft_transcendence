import pool from "../config/db";

export async function fetchAllCategories() {
	const result = await pool.query("SELECT id, categorie_name, categorie_desc FROM categories");
	return result.rows;
}

export { fetchAllCategories };