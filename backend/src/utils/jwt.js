import jwt from "jsonwebtoken";

const generateAccessToken = (id, role) => {
	return jwt.sign(
		{ id, role },
		process.env.ACCESS_TOKEN_SECRET,
		{ expiresIn: '30m' }
	)
}

const generateRefreshToken = (id) => {
	return jwt.sign(
		{id: id},
		process.env.REFRESH_TOKEN_SECRET,
		{expiresIn: '7d'}
	)
}

const verifyRefreshToken = (token) => {
	return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
}

const verifyAccessToken = (token) => {
	return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
}

export { generateAccessToken, generateRefreshToken, verifyRefreshToken, verifyAccessToken};