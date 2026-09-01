import { verifyAccessToken } from "../utils/jwt.js";

async function authenticateUser(req, res, next) {
	const authHeader = req.headers["authorization"];
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({ status: "error", message: "access tokent required"});
	}
	const token = authHeader.split(" ")[1];
	try {
		const decoded = verifyAccessToken(token);
		req.user = decoded;
		next();
	}
	catch (err) {
		console.error(err.message);
		res.status(403).json({ status: "error", message: "Invalid or expired token" });
	}
}

export {authenticateUser};