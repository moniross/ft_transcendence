import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";
import { uploadedImageUrlSchema } from "../validations/imageValidation.js";

const eventCoverUrlSchema = uploadedImageUrlSchema("events");

async function authorizeEventCover(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void | Response> {
	const coverPath = `${req.baseUrl}${req.path}`;
	const parsed = eventCoverUrlSchema.safeParse(coverPath);
	if (!parsed.success) {
		return res.status(404).json({ status: "error", message: "Cover image not found" });
	}

	try {
		const event = await prisma.events.findFirst({
			where: { cover_path: coverPath },
			select: { organizer_id: true, event_status: true },
		});

		if (!event) {
			return res.status(404).json({ status: "error", message: "Cover image not found" });
		}

		if (event.event_status === "published") {
			next();
			return;
		}

		if (!req.user) {
			return res.status(401).json({ status: "error", message: "access token required" });
		}

		if (event.organizer_id !== req.user.id && req.user.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				message: "You are not authorized to access this cover image",
			});
		}

		res.locals.isPrivateCover = true;
		next();
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		return res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

export { authorizeEventCover };
