import type { RequestHandler } from "express";
import { AppError } from "../shared/errors/app-error.js";
import { verifyAccessToken } from "../shared/security/jwt.js";

export const authenticate: RequestHandler = (req, _res, next) => {
	const authorization = req.headers.authorization;

	if (!authorization?.startsWith("Bearer ")) {
		next(new AppError("Authentication required", 401));
		return;
	}

	const token = authorization.slice(7);

	try {
		const payload = verifyAccessToken(token);

		req.user = {
			userId: payload.sub,
		};

		next();
	} catch {
		next(new AppError("Invalid or expired token", 401));
	}
};
