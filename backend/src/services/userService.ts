import { prisma } from "../config/prisma.js";
import type { User, PublicUser, MeUser } from "../types/user.types.js";

const PUBLIC_USER_SELECT = {
	id: true,
	display_name: true,
	avatar_url: true,
	bio: true,
} as const;

const ME_USER_SELECT = {
	id: true,
	email: true,
	display_name: true,
	avatar_url: true,
	bio: true,
	user_lang: true,
	user_role: true,
	created_at: true,
	updated_at: true,
} as const;

async function fetchAllUsers(): Promise<PublicUser[]> {
	const users = await prisma.users.findMany({
		where: { is_active: true },
		select: PUBLIC_USER_SELECT,
	});
	return users;
}

async function fetchUserById(id: string): Promise<PublicUser | null> {
	const user = await prisma.users.findFirst({
		where: {
			id,
			is_active: true,
		},
		select: PUBLIC_USER_SELECT,
	});
	return user;
}

async function fetchMeById(id: string): Promise<MeUser | null> {
	const userMe = await prisma.users.findUnique({
		where: { id },
		select: ME_USER_SELECT,
	});
	return userMe;
}

async function checkUserById(
	id: string,
): Promise<Pick<User, "id" | "is_active" | "user_role"> | null> {
	const user = await prisma.users.findUnique({
		where: { id },
		select: {
			id: true,
			is_active: true,
			user_role: true,
		},
	});
	return user;
}

export { fetchAllUsers, fetchUserById, fetchMeById, checkUserById };
