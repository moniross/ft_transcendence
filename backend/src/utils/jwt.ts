import jwt from "jsonwebtoken";
import type { UserRole, AccessTokenPayload, RefreshTokenPayload } from "../types/auth.types.js";

const generateAccessToken = (id: string, role: UserRole): string => {
	return jwt.sign({ id, role }, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: "30m" });
};

const generateRefreshToken = (id: string): string => {
	return jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET as string, { expiresIn: "7d" });
};

const verifyRefreshToken = (token: string): RefreshTokenPayload => {
	return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET as string) as RefreshTokenPayload;
};

const verifyAccessToken = (token: string): AccessTokenPayload => {
	return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as AccessTokenPayload;
};

export { generateAccessToken, generateRefreshToken, verifyRefreshToken, verifyAccessToken };
