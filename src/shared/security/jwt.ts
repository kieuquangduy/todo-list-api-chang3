import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export interface AccessTokenPayload {
	sub: string;
}

export const signAccessToken = (userId: string): string => {
	return jwt.sign({ sub: userId }, env.JWT_SECRET, {
		expiresIn: "1h",
	});
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
	const payload = jwt.verify(token, env.JWT_SECRET);

	if (typeof payload === "string" || typeof payload.sub !== "string") {
		throw new Error("Invalid token payload");
	}
	return {
		sub: payload.sub,
	};
};
