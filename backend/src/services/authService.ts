import { prisma } from "../config/prisma.js";
import type { User, AuthUserResponse } from "../types/user.types.js";

const AUTH_USER_SELECT = {
	id: true,
	email: true,
	display_name: true,
	is_active: true,
	user_role: true,
	avatar_path: true,
} as const;

const REFRESH_TOKEN_USER_SELECT = {
	id: true,
	is_active: true,
	email: true,
	user_role: true,
} as const;

async function findUserByEmail(email: string): Promise<User | null> {
	const user = await prisma.users.findUnique({
		where: { email },
	});
	return user;
}

async function findUserByGoogleID(googleID: string): Promise<User | null> {
	const user = await prisma.users.findUnique({
		where: { google_id: googleID },
	});
	return user;
}

async function createUser(
	email: string,
	hashedPassword: string | null,
	displayName: string,
	googleID: string | null,
): Promise<AuthUserResponse> {
	const newUser = await prisma.users.create({
		data: {
			email,
			hashed_password: hashedPassword,
			display_name: displayName,
			google_id: googleID,
		},
		select: AUTH_USER_SELECT,
	});
	return newUser;
}

async function updateAvatar(avatarPath: string, userId: string): Promise<AuthUserResponse> {
	const updatedUser = await prisma.users.update({
		where: { id: userId },
		data: {
			avatar_path: avatarPath,
		},
		select: AUTH_USER_SELECT,
	});
	return updatedUser;
}

async function updateRefreshToken(refreshToken: string, userId: string): Promise<void> {
	await prisma.users.update({
		where: { id: userId },
		data: {
			refresh_token: refreshToken,
		},
	});
}

async function removeRefreshToken(refreshToken: string): Promise<void> {
	await prisma.users.updateMany({
		where: { refresh_token: refreshToken },
		data: { refresh_token: null },
	});
}

async function getUserByRefreshToken(
	refreshToken: string,
): Promise<Pick<User, "id" | "is_active" | "email" | "user_role"> | null> {
	const user = await prisma.users.findUnique({
		where: { refresh_token: refreshToken },
		select: REFRESH_TOKEN_USER_SELECT,
	});
	return user;
}

export {
	findUserByEmail,
	createUser,
	updateRefreshToken,
	removeRefreshToken,
	getUserByRefreshToken,
	findUserByGoogleID,
	updateAvatar,
};
