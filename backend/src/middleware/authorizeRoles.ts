import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../types/auth.types.js";

const authorizeRoles = (...allowedRoles: UserRole[]) => {
	return (req: Request, res: Response, next: NextFunction) => {
		if (!req.user || !allowedRoles.includes(req.user.role)) {
			return res.status(403).json({ status: "error", message: "Access forbidden" });
		}
		next();
	};
};

export { authorizeRoles };
