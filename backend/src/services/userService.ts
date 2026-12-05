import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type {
	User,
	PublicUser,
	MeUser,
	UpdatedProfile,
	UpdatedPreferences,
	UpdatedAvatar,
	UpdatedBanner,
} from "../types/user.types.js";
import type { OrganizerApplicationResponse } from "../types/organizerApplication.types.js";
import { AppError } from "../utils/errors.js";
import { prepareImage, removeImage, saveImage } from "../utils/image.js";
import { removePdf, savePdf, validatePdf } from "../utils/pdf.js";
import type { PaginationQueryInput } from "../validations/globalValidation.js";
import type { UpdateMeInput, UpdatePreferencesInput } from "../validations/userValidation.js";

const PUBLIC_USER_SELECT = {
	id: true,
	username: true,
	display_name: true,
	avatar_path: true,
	banner_path: true,
	bio: true,
	user_role: true,
	created_at: true,
} as const;

const ME_USER_SELECT = {
	id: true,
	email: true,
	username: true,
	display_name: true,
	avatar_path: true,
	banner_path: true,
	bio: true,
	location: true,
	user_lang: true,
	user_theme: true,
	user_role: true,
	created_at: true,
	updated_at: true,
} as const;

const APPLICATION_SELECT = {
	id: true,
	user_id: true,
	reason: true,
	document_path: true,
	status: true,
	submitted_at: true,
	updated_at: true,
} as const;

async function fetchAllUsers({
	page,
	limit,
	excludeUserId,
}: PaginationQueryInput & { excludeUserId?: string }): Promise<{
	users: PublicUser[];
	pageCount: number;
	totalCount: number;
}> {
	const [users, meta] = await prisma.users
		.paginate({
			where: {
				is_active: true,
				...(excludeUserId ? { id: { not: excludeUserId } } : {}),
			},
			orderBy: { created_at: "desc" },
			select: PUBLIC_USER_SELECT,
		})
		.withPages({
			page,
			limit,
			includePageCount: true,
		});

	return {
		users,
		pageCount: meta.pageCount,
		totalCount: meta.totalCount,
	};
}

async function searchUsers({
	page,
	limit,
	q,
	excludeUserId,
}: PaginationQueryInput & { q: string; excludeUserId?: string }): Promise<{
	users: PublicUser[];
	pageCount: number;
	totalCount: number;
}> {
	const [users, meta] = await prisma.users
		.paginate({
			where: {
				is_active: true,
				...(excludeUserId ? { id: { not: excludeUserId } } : {}),
				OR: [
					{ display_name: { contains: q, mode: "insensitive" } },
					{ username: { contains: q, mode: "insensitive" } },
				],
			},
			orderBy: { created_at: "desc" },
			select: PUBLIC_USER_SELECT,
		})
		.withPages({
			page,
			limit,
			includePageCount: true,
		});

	return {
		users,
		pageCount: meta.pageCount,
		totalCount: meta.totalCount,
	};
}

async function fetchUserById(id: string): Promise<PublicUser> {
	const user = await prisma.users.findFirst({
		where: {
			id,
			is_active: true,
		},
		select: PUBLIC_USER_SELECT,
	});
	if (!user) {
		throw new AppError(404, "User not found");
	}
	return user;
}

async function fetchMeById(id: string): Promise<MeUser> {
	const userMe = await prisma.users.findUnique({
		where: { id },
		select: ME_USER_SELECT,
	});
	if (!userMe) {
		throw new AppError(404, "User not found");
	}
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

async function updateMe(id: string, data: UpdateMeInput): Promise<UpdatedProfile> {
	try {
		return await prisma.users.update({
			where: { id },
			data: {
				display_name: data.displayName,
				bio: data.bio,
				location: data.location,
			},
			select: {
				...(data.displayName !== undefined && { display_name: true }),
				...(data.bio !== undefined && { bio: true }),
				...(data.location !== undefined && { location: true }),
			},
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function updatePreferences(
	id: string,
	data: UpdatePreferencesInput,
): Promise<UpdatedPreferences> {
	try {
		return await prisma.users.update({
			where: { id },
			data: {
				user_lang: data.userLang,
				user_theme: data.userTheme,
			},
			select: {
				...(data.userLang !== undefined && { user_lang: true }),
				...(data.userTheme !== undefined && { user_theme: true }),
			},
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function updateUserAvatar(id: string, fileBuffer: Buffer): Promise<UpdatedAvatar> {
	const existingUser = await prisma.users.findUnique({
		where: { id },
		select: { avatar_path: true },
	});
	if (!existingUser) {
		throw new AppError(404, "User not found");
	}

	const processedBuffer = await prepareImage(fileBuffer, "avatar");
	const avatarPath = await saveImage(processedBuffer, "avatar");

	try {
		const user = await prisma.users.update({
			where: { id },
			data: {
				avatar_path: avatarPath,
			},
			select: { avatar_path: true },
		});
		await removeImage(existingUser.avatar_path, "avatar");
		return user;
	} catch (err: unknown) {
		await removeImage(avatarPath, "avatar");
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function removeUserAvatar(id: string): Promise<UpdatedAvatar> {
	const existingUser = await prisma.users.findUnique({
		where: { id },
		select: { avatar_path: true },
	});
	if (!existingUser) {
		throw new AppError(404, "User not found");
	}

	try {
		const user = await prisma.users.update({
			where: { id },
			data: {
				avatar_path: null,
			},
			select: { avatar_path: true },
		});
		await removeImage(existingUser.avatar_path, "avatar");
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function updateUserBanner(id: string, fileBuffer: Buffer): Promise<UpdatedBanner> {
	const existingUser = await prisma.users.findUnique({
		where: { id },
		select: { banner_path: true },
	});
	if (!existingUser) {
		throw new AppError(404, "User not found");
	}

	const processedBuffer = await prepareImage(fileBuffer, "banner");
	const bannerPath = await saveImage(processedBuffer, "banner");

	try {
		const user = await prisma.users.update({
			where: { id },
			data: {
				banner_path: bannerPath,
			},
			select: { banner_path: true },
		});
		await removeImage(existingUser.banner_path, "banner");
		return user;
	} catch (err: unknown) {
		await removeImage(bannerPath, "banner");
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function removeUserBanner(id: string): Promise<UpdatedBanner> {
	const existingUser = await prisma.users.findUnique({
		where: { id },
		select: { banner_path: true },
	});
	if (!existingUser) {
		throw new AppError(404, "User not found");
	}

	try {
		const user = await prisma.users.update({
			where: { id },
			data: {
				banner_path: null,
			},
			select: { banner_path: true },
		});
		await removeImage(existingUser.banner_path, "banner");
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(404, "User not found");
		}
		throw err;
	}
}

async function fetchMyOrganizerApplication(
	userId: string,
): Promise<OrganizerApplicationResponse | null> {
	return prisma.organizer_applications.findFirst({
		where: { user_id: userId },
		orderBy: { submitted_at: "desc" },
		select: APPLICATION_SELECT,
	});
}

async function submitOrganizerApplication(
	userId: string,
	reason: string,
	fileBuffer: Buffer,
): Promise<OrganizerApplicationResponse> {
	const existingUser = await prisma.users.findUnique({
		where: { id: userId },
		select: { id: true, user_role: true },
	});
	if (!existingUser) {
		throw new AppError(404, "User not found");
	}
	if (existingUser.user_role === "ORGANIZER" || existingUser.user_role === "ADMIN") {
		throw new AppError(400, "You already have organizer access");
	}

	const existingApplication = await prisma.organizer_applications.findFirst({
		where: { user_id: userId, status: { not: "rejected" } },
		select: { id: true },
	});
	const conflictMessage = "You already have a pending or approved organizer application";
	if (existingApplication) {
		throw new AppError(409, conflictMessage);
	}

	await validatePdf(fileBuffer);
	const documentPath = await savePdf(fileBuffer);

	try {
		return await prisma.organizer_applications.create({
			data: {
				user_id: userId,
				reason,
				document_path: documentPath,
				status: "pending",
			},
			select: APPLICATION_SELECT,
		});
	} catch (err: unknown) {
		await removePdf(documentPath);
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
			throw new AppError(409, conflictMessage);
		}
		throw err;
	}
}

async function withdrawOrganizerApplication(
	userId: string,
	applicationId: string,
): Promise<{ id: string }> {
	const existing = await prisma.organizer_applications.findUnique({
		where: { id: applicationId },
		select: { id: true, user_id: true, status: true },
	});

	if (!existing || existing.user_id !== userId) {
		throw new AppError(404, "Application not found");
	}
	if (existing.status !== "pending") {
		throw new AppError(400, "Only pending applications can be withdrawn");
	}

	try {
		const deleted = await prisma.organizer_applications.delete({
			where: {
				id: applicationId,
				user_id: userId,
				status: "pending",
			},
			select: { id: true, document_path: true },
		});
		await removePdf(deleted.document_path);
		return { id: deleted.id };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			throw new AppError(409, "Application is no longer pending and cannot be withdrawn");
		}
		throw err;
	}
}

export {
	fetchAllUsers,
	searchUsers,
	fetchUserById,
	fetchMeById,
	checkUserById,
	updateMe,
	updatePreferences,
	updateUserAvatar,
	removeUserAvatar,
	updateUserBanner,
	removeUserBanner,
	fetchMyOrganizerApplication,
	submitOrganizerApplication,
	withdrawOrganizerApplication,
};
