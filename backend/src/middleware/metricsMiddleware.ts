import type { Request, Response, NextFunction } from "express";
import { httpRequests, httpDuration } from "../config/metrics.js";

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
	const normalizedPath = req.path.toLowerCase().replace(/\/+$/, "") || "/";
	if (normalizedPath === "/metrics" || normalizedPath === "/api/health") {
		next();
		return;
	}

	const endTimer = httpDuration.startTimer();

	res.once("finish", () => {
		let route = "unmatched";

		if (req.route && typeof req.route.path === "string") {
			const fullPath = req.baseUrl.toLowerCase() + req.route.path;
			route = fullPath.replace(/\/+/g, "/");
		}
		const labels = {
			method: req.method,
			route,
			status_code: String(res.statusCode),
		};
		httpRequests.inc(labels);
		endTimer(labels);
	});
	next();
}
