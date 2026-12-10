import { describe, expect, it } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import app from "../src/app.js";

describe("Authentication API", () => {
	const email = `test-${randomUUID()}@example.com`;
	const password = "12345678";

	it("should register a new user", async () => {
		const response = await request(app)
			.post("/api/auth/register")
			.send({ email, password });

		expect(response.status).toBe(201);

		expect(response.body.data.user.email).toBe(email);

		expect(response.body.data.accessToken).toBeTypeOf("string");

		expect(response.body.data.user).not.toHaveProperty("password");
	});

	it("should reject duplicate email", async () => {
		const duplicateEmail = `duplicate-${randomUUID()}@example.com`;

		await request(app).post("/api/auth/register").send({
			email: duplicateEmail,
			password,
		});

		const response = await request(app).post("/api/auth/register").send({
			email: duplicateEmail,
			password,
		});

		expect(response.status).toBe(409);
	});

	it("should reject invalid registration data", async () => {
		const response = await request(app).post("/api/auth/register").send({
			email: "invalid-email",
			password: "123",
		});

		expect(response.status).toBe(400);
	});

	it("should login with correct credentials", async () => {
		const loginEmail = `login-${randomUUID()}@example.com`;

		await request(app).post("/api/auth/register").send({
			email: loginEmail,
			password,
		});

		const response = await request(app).post("/api/auth/login").send({
			email: loginEmail,
			password,
		});

		expect(response.status).toBe(200);
		expect(response.body.data.accessToken).toBeTypeOf("string");
		expect(response.body.data.user.email).toBe(loginEmail);

		expect(response.body.data.user).not.toHaveProperty("password");
	});

	it("should reject incorrect password", async () => {
		const loginEmail = `wrong-${randomUUID()}@example.com`;

		await request(app).post("/api/auth/register").send({
			email: loginEmail,
			password,
		});

		const response = await request(app).post("/api/auth/login").send({
			email: loginEmail,
			password: "wrong-password",
		});

		expect(response.status).toBe(401);
	});
});
