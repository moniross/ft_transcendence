import {
	fetchAllUsers,
	searchUsers,
	fetchUserById,
	fetchMeById,
	updateMe,
	updatePreferences,
	updateUserAvatar,
	removeUserAvatar,
	updateUserBanner,
	removeUserBanner,
	fetchMyOrganizerApplication,
	submitOrganizerApplication,
	withdrawOrganizerApplication,
} from "../services/userService.js";
import { uuidSchema } from "../validations/globalValidation.js";
import { createOrganizerApplicationSchema } from "../validations/organizerApplicationValidation.js";
import {
	usersQuerySchema,
	updateMeSchema,
	updatePreferencesSchema,
} from "../validations/userValidation.js";
import { AppError } from "../utils/errors.js";
import type { Request, Response } from "express";

function handleError(res: Response, err: unknown): Response {
	if (err instanceof AppError) {
		console.error(err.message);
		return res.status(err.statusCode).json({ status: "error", message: err.message });
	}
	if (err instanceof Error) {
		console.error(err.message);
	}
	return res.status(500).json({ status: "error", message: "internal server error" });
}

async function getUsers(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = usersQuerySchema.safeParse(req.query);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				message: parsed.error.issues.map((issue) => issue.message),
			});
		}
		const { page, limit, q } = parsed.data;
		const excludeUserId = req.user?.id;
		const { users, pageCount, totalCount } = q
			? await searchUsers({ page, limit, q, excludeUserId })
			: await fetchAllUsers({ page, limit, excludeUserId });
		res.status(200).json({
			status: "success",
			data: users,
			meta: {
				page,
				limit,
				totalPages: pageCount,
				totalItems: totalCount,
			},
		});
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function getUser(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const user = await fetchUserById(parsed.data);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function getMe(req: Request, res: Response): Promise<void | Response> {
	try {
		const user = await fetchMeById(req.user!.id);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function putMe(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = updateMeSchema.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				message: parsed.error.issues.map((issue) => issue.message),
			});
		}
		const user = await updateMe(req.user!.id, parsed.data);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function putPreferences(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = updatePreferencesSchema.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				message: parsed.error.issues.map((issue) => issue.message),
			});
		}
		const user = await updatePreferences(req.user!.id, parsed.data);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function putAvatar(req: Request, res: Response): Promise<void | Response> {
	try {
		const user = await updateUserAvatar(req.user!.id, req.file!.buffer);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function deleteAvatar(req: Request, res: Response): Promise<void | Response> {
	try {
		const user = await removeUserAvatar(req.user!.id);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function putBanner(req: Request, res: Response): Promise<void | Response> {
	try {
		const user = await updateUserBanner(req.user!.id, req.file!.buffer);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function deleteBanner(req: Request, res: Response): Promise<void | Response> {
	try {
		const user = await removeUserBanner(req.user!.id);
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function getMyApplication(req: Request, res: Response): Promise<void | Response> {
	try {
		const application = await fetchMyOrganizerApplication(req.user!.id);
		res.status(200).json({ status: "success", data: application });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function postApplication(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = createOrganizerApplicationSchema.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				message: parsed.error.issues.map((issue) => issue.message),
			});
		}
		const application = await submitOrganizerApplication(
			req.user!.id,
			parsed.data.reason,
			req.file!.buffer,
		);
		res.status(201).json({ status: "success", data: application });
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

async function deleteApplication(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid application id" });
		}
		const deleted = await withdrawOrganizerApplication(req.user!.id, parsed.data);
		res.status(200).json({
			status: "success",
			message: "Application withdrawn successfully",
			data: deleted,
		});
	} catch (err: unknown) {
		return handleError(res, err);
	}
}

export {
	getUsers,
	getUser,
	getMe,
	putMe,
	putPreferences,
	putAvatar,
	deleteAvatar,
	putBanner,
	deleteBanner,
	getMyApplication,
	postApplication,
	deleteApplication,
};
