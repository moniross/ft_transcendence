import jtw from "jsonwebtoken";

const generateAccessToken = (id, role) => {
	return jwt.sign(
		{ id, role },
		process.env.ACCESS_TOKEN_SECRET,
		{ expireIn: '15m' }
	)
}

const generateRefreshToken = (id) => {
	return jwt.sign(
		{id: id},
		process.env.REFRESH_TOKEN_SECRET,
		{expireIn: '7d'}
	)
}

export { generateAccessToken, generateRefreshToken };