import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../shared/errors/app-error.js";

export const validate = (schema: ZodType): RequestHandler => {
	return (req, _res, next) => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			const errors = result.error.issues.map((issue) => ({
				field: issue.path.join("."),
				message: issue.message,
			}));

			next(new AppError(`Validation failed: ${JSON.stringify(errors)}`, 400));

			return;
		}
		req.body = result.data;
		next();
	};
};
