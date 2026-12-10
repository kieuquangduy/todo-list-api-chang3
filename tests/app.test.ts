import request from "supertest";
import { describe, expect, it } from "vitest";

import app from "../src/app.js";

describe("App Core Routes & Error Handling", () => {
	it("should return 200 on GET /health", async () => {
		const response = await request(app).get("/health");

		expect(response.status).toBe(200);
		expect(response.body).toEqual({
			status: "success",
			message: "Todo List API is running",
		});
	});

	it("should return 404 for unknown routes", async () => {
		const response = await request(app).get("/api/non-existent-route");

		expect(response.status).toBe(404);
		expect(response.body).toEqual({
			status: "error",
			message: "Route not found",
		});
	});
});
