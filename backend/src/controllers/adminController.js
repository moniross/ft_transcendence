import {adminFetchAllUsers, adminFetchUserById, updateUserRole, updateUserStatus} from "../services/adminService.js";
import {uuidSchema} from "../validations/globalValidation.js";
import {querySchema, roleSchema, statusSchema} from "../validations/adminValidation.js";
async function adminGetUsers(req, res) {
	try {
		const parsed = querySchema.safeParse(req.query);
		if (!parsed.success) {
			return res.status(400).json({status: "error", message: parsed.error.issues[0].message});
		}
		const {users, totalUsers} = await adminFetchAllUsers(parsed.data);
		const totalPages = Math.ceil(totalUsers / parsed.data.limit);
		res.status(200).json({
			status: "success",
			data: {
				users,
				pagination: {
					currentPage: parsed.data.page,
					limit: parsed.data.limit,
					totalUsers: totalUsers,
					totalPages: totalPages
				}
			}
		});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({status: "error", message: "internal server error"});
	}
}

async function adminGetUser(req, res) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const user = await adminFetchUserById(parsed.data);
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

async function changeUserRole(req, res) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const parsedBody = roleSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res.status(400).json({ status: "error", message: parsedBody.error.issues[0].message });
		}
		const user = await updateUserRole(parsedId.data, parsedBody.data.role);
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

async function changeUserStatus(req, res) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const parsedBody = statusSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res.status(400).json({ status: "error", message: parsedBody.error.issues[0].message });
		}
		if (req.user.id.toLowerCase() === parsedId.data.toLowerCase()) {
			return res.status(400).json({status: "error", message: "Admin cannot change their own status"});
		}
		const user = await updateUserStatus(parsedId.data, parsedBody.data.isActive);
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

export {adminGetUsers, adminGetUser, changeUserRole, changeUserStatus};