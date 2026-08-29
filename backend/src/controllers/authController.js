import pool from "../config/db.js";
import bcrypt from "bcrypt";

async function registerUser(req, res) {
	try {
		const {username, email, password} = req.body;
		const existUser = await pool.query("SELECT * WHERE email = $1;", [email]);
		if (existUser) {
			res.status(400).json({status: "error", message: "email is already exist"});
		}
		username = 
		await pool.query(`
			INSERT INTO users (email, hashed_password, display_name)
			VALUES ($1, $2, $3)
			`, [email, password, username]);
	}
	catch(err) {
		console.error(err.message);
		res.status(200).json({ status: "error", message: "internal server error" });
	}
}
export {registerUser};