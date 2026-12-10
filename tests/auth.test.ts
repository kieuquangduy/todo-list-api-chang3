import request from "supertest";
import { describe, expect, it } from "vitest";

import app from "../src/app.js";
import { signAccessToken } from "../src/shared/security/jwt.js";

describe("Authentication Middleware", () => {
	it("should return 401 when token is missing", async () => {
		const response = await request(app).get("/api/auth/me");

		expect(response.status).toBe(401);
		expect(response.body.message).toBe("Authentication required");
	});

	it("should return 401 when token is invalid", async () => {
		const response = await request(app)
			.get("/api/auth/me")
			.set("Authorization", "Bearer invalid-token");

		expect(response.status).toBe(401);
		expect(response.body.message).toBe("Invalid or expired token");
	});

	it("should return 200 when token is valid", async () => {
		const userId = "test-user-123";
		const token = signAccessToken(userId);

		const response = await request(app)
			.get("/api/auth/me")
			.set("Authorization", `Bearer ${token}`);

		expect(response.status).toBe(200);
		expect(response.body.data.userId).toBe(userId);
	});
});
