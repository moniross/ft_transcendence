import { fetchAllUsers, fetchUserById, fetchMeById } from "../services/userService.js";
import {uuidSchema} from "../validations/globalValidation.js"

async function getUsers(req, res) {
	try {
		const result = await fetchAllUsers();
		res.status(200).json({status: "success", data: result});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({status: "error", message: "internal server error"});
	}
}

async function getUser(req, res) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const user = await fetchUserById(parsed.data);
		if (!user) {
			return res.status(404).json({status: "error", message: "user not found"});
		}
		res.status(200).json({status: "success", data: user});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({status: "error", message: "internal server error"});
	}
}

async function getMe(req, res) {
	try {
		const user = await fetchMeById(req.user.id);
		if (!user) {
			return res.status(404).json({status: "error", message: "user not found"});
		}
		res.status(200).json({status: "success", data: user});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({status: "error", message: "internal server error"});
	}
}

export {getUsers, getUser, getMe};