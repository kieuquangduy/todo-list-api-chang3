import type { ErrorRequestHandler } from "express";

import { AppError } from "../shared/errors/app-error.js";

export const errorHandler: ErrorRequestHandler = (
	error: unknown,
	_req,
	res,
	next,
) => {
	if (res.headersSent) {
		next(error);
		return;
	}

	if (error instanceof AppError) {
		res.status(error.statusCode).json({
			status: "error",
			message: error.message,
		});
		return;
	}

	console.error(error);

	res.status(500).json({
		status: "error",
		message: "Internal Server Error",
	});
};
