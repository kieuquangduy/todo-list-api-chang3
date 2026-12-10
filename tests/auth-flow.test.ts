import { randomUUID } from "node:crypto";
import request from "supertest";
import { describe, expect, it } from "vitest";

import app from "../src/app.js";

describe("Authentication API", () => {
	const email = `test-${randomUUID()}@example.com`;
	const password = "12345678";

	it("should register a new user", async () => {
		const response = await request(app)
			.post("/api/auth/register")
			.send({ email, password });

		expect(response.status).toBe(201);
		expect(response.body.status).toBe("success");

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

	it("should reject login for non-existent user", async () => {
		const response = await request(app)
			.post("/api/auth/login")
			.send({
				email: `missing-${randomUUID()}@example.com`,
				password,
			});

		expect(response.status).toBe(401);
		expect(response.body.message).toBe("Invalid email or password");
	});

	it("should reject invalid login payload", async () => {
		const response = await request(app).post("/api/auth/login").send({
			email: "not-an-email",
			password: "",
		});

		expect(response.status).toBe(400);
	});

	it("should access /api/auth/me using token from login", async () => {
		const meEmail = `me-${randomUUID()}@example.com`;

		const registerRes = await request(app).post("/api/auth/register").send({
			email: meEmail,
			password,
		});

		const loginRes = await request(app).post("/api/auth/login").send({
			email: meEmail,
			password,
		});

		const meRes = await request(app)
			.get("/api/auth/me")
			.set("Authorization", `Bearer ${loginRes.body.data.accessToken}`);

		expect(meRes.status).toBe(200);
		expect(meRes.body.status).toBe("success");
		expect(meRes.body.data.userId).toBe(registerRes.body.data.user.id);
	});
});
