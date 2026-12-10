import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";

import { container } from "../../container.js";
import type { LoginInput, RegisterInput } from "./auth.validation.js";

export const register: RequestHandler<
	ParamsDictionary,
	unknown,
	RegisterInput
> = async (req, res) => {
	const result = await container.authService.register(req.body);

	res.status(201).json({
		status: "success",
		data: result,
	});
};

export const login: RequestHandler<
	ParamsDictionary,
	unknown,
	LoginInput
> = async (req, res) => {
	const result = await container.authService.login(req.body);

	res.status(200).json({
		status: "success",
		data: result,
	});
};

export const me: RequestHandler = (req, res) => {
	res.status(200).json({
		status: "success",
		data: {
			userId: req.user?.userId,
		},
	});
};
