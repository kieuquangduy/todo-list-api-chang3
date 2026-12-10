import { randomUUID } from "node:crypto";
import request from "supertest";
import { describe, expect, it } from "vitest";

import app from "../src/app.js";

const registerAndGetAuth = async () => {
	const email = `todo-user-${randomUUID()}@example.com`;
	const password = "password123";

	const response = await request(app)
		.post("/api/auth/register")
		.send({ email, password });

	expect(response.status).toBe(201);

	return {
		userId: response.body.data.user.id as string,
		token: response.body.data.accessToken as string,
	};
};

describe("Todos API", () => {
	describe("Authentication protection", () => {
		it("should reject all todo endpoints without token", async () => {
			const id = randomUUID();

			const [listRes, createRes, getRes, updateRes, deleteRes] =
				await Promise.all([
					request(app).get("/api/todos"),
					request(app).post("/api/todos").send({ title: "Unauthorized" }),
					request(app).get(`/api/todos/${id}`),
					request(app).patch(`/api/todos/${id}`).send({ completed: true }),
					request(app).delete(`/api/todos/${id}`),
				]);

			expect(listRes.status).toBe(401);
			expect(createRes.status).toBe(401);
			expect(getRes.status).toBe(401);
			expect(updateRes.status).toBe(401);
			expect(deleteRes.status).toBe(401);
		});

		it("should reject todo requests with an invalid token", async () => {
			const response = await request(app)
				.get("/api/todos")
				.set("Authorization", "Bearer invalid-token");

			expect(response.status).toBe(401);
			expect(response.body.message).toBe("Invalid or expired token");
		});
	});

	describe("POST /api/todos (Create)", () => {
		it("should create a todo with title and description", async () => {
			const { userId, token } = await registerAndGetAuth();

			const response = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({
					title: "  Learn Express  ",
					description: "  Build Todo API  ",
				});

			expect(response.status).toBe(201);
			expect(response.body.status).toBe("success");
			expect(response.body.data).toMatchObject({
				userId,
				title: "Learn Express",
				description: "Build Todo API",
				completed: false,
			});
			expect(response.body.data.id).toBeTypeOf("string");
			expect(response.body.data.createdAt).toBeTypeOf("string");
			expect(response.body.data.updatedAt).toBeTypeOf("string");
		});

		it("should default description to null when omitted", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "No description task" });

			expect(response.status).toBe(201);
			expect(response.body.data.title).toBe("No description task");
			expect(response.body.data.description).toBeNull();
			expect(response.body.data.completed).toBe(false);
		});

		it("should reject empty or whitespace-only title", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "   " });

			expect(response.status).toBe(400);
		});

		it("should reject unknown extra fields due to strict schema", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({
					title: "Valid title",
					completed: true,
				});

			expect(response.status).toBe(400);
		});
	});

	describe("GET /api/todos (List & Isolation)", () => {
		it("should return an empty list for a new user", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${token}`);

			expect(response.status).toBe(200);
			expect(response.body.status).toBe("success");
			expect(response.body.data).toEqual([]);
		});

		it("should return only todos belonging to the authenticated user", async () => {
			const userA = await registerAndGetAuth();
			const userB = await registerAndGetAuth();

			await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${userA.token}`)
				.send({ title: "User A Task 1" });

			await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${userA.token}`)
				.send({ title: "User A Task 2" });

			await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${userB.token}`)
				.send({ title: "User B Task 1" });

			const listA = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${userA.token}`);

			const listB = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${userB.token}`);

			expect(listA.status).toBe(200);
			expect(listA.body.data).toHaveLength(2);
			expect(
				listA.body.data.every(
					(t: { userId: string }) => t.userId === userA.userId,
				),
			).toBe(true);

			expect(listB.status).toBe(200);
			expect(listB.body.data).toHaveLength(1);
			expect(listB.body.data[0].title).toBe("User B Task 1");
		});
	});

	describe("GET /api/todos/:id (Get by ID & Ownership)", () => {
		it("should return a todo by id for its owner", async () => {
			const { token } = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "Read by ID" });

			const todoId = createRes.body.data.id as string;

			const response = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`);

			expect(response.status).toBe(200);
			expect(response.body.status).toBe("success");
			expect(response.body.data.id).toBe(todoId);
			expect(response.body.data.title).toBe("Read by ID");
		});

		it("should return 404 when todo does not exist", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.get(`/api/todos/${randomUUID()}`)
				.set("Authorization", `Bearer ${token}`);

			expect(response.status).toBe(404);
			expect(response.body.message).toBe("Todo not found");
		});

		it("should return 403 when accessing another user's todo", async () => {
			const owner = await registerAndGetAuth();
			const otherUser = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${owner.token}`)
				.send({ title: "Private todo" });

			const todoId = createRes.body.data.id as string;

			const response = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${otherUser.token}`);

			expect(response.status).toBe(403);
			expect(response.body.message).toBe("You do not own this Todo");
		});
	});

	describe("PATCH /api/todos/:id (Update & Validation)", () => {
		it("should partially update a todo without overwriting omitted fields", async () => {
			const { token } = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({
					title: "Original title",
					description: "Original description",
				});

			const todo = createRes.body.data;

			const updateCompleted = await request(app)
				.patch(`/api/todos/${todo.id}`)
				.set("Authorization", `Bearer ${token}`)
				.send({ completed: true });

			expect(updateCompleted.status).toBe(200);
			expect(updateCompleted.body.data).toMatchObject({
				id: todo.id,
				userId: todo.userId,
				title: "Original title",
				description: "Original description",
				completed: true,
				createdAt: todo.createdAt,
			});

			const clearDescription = await request(app)
				.patch(`/api/todos/${todo.id}`)
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "Updated title", description: null });

			expect(clearDescription.status).toBe(200);
			expect(clearDescription.body.data).toMatchObject({
				id: todo.id,
				title: "Updated title",
				description: null,
				completed: true,
			});
		});

		it("should reject empty update payload", async () => {
			const { token } = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "Task" });

			const response = await request(app)
				.patch(`/api/todos/${createRes.body.data.id}`)
				.set("Authorization", `Bearer ${token}`)
				.send({});

			expect(response.status).toBe(400);
		});

		it("should reject unknown fields on update", async () => {
			const { token } = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "Task" });

			const response = await request(app)
				.patch(`/api/todos/${createRes.body.data.id}`)
				.set("Authorization", `Bearer ${token}`)
				.send({ userId: "hijack-user" });

			expect(response.status).toBe(400);
		});

		it("should return 404 when updating non-existent todo", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.patch(`/api/todos/${randomUUID()}`)
				.set("Authorization", `Bearer ${token}`)
				.send({ completed: true });

			expect(response.status).toBe(404);
			expect(response.body.message).toBe("Todo not found");
		});

		it("should return 403 and keep todo unchanged when another user tries to update", async () => {
			const owner = await registerAndGetAuth();
			const otherUser = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${owner.token}`)
				.send({ title: "Owner task" });

			const todoId = createRes.body.data.id as string;

			const forbiddenRes = await request(app)
				.patch(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${otherUser.token}`)
				.send({ title: "Hacked title" });

			expect(forbiddenRes.status).toBe(403);
			expect(forbiddenRes.body.message).toBe("You do not own this Todo");

			const verifyRes = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${owner.token}`);

			expect(verifyRes.status).toBe(200);
			expect(verifyRes.body.data.title).toBe("Owner task");
		});
	});

	describe("DELETE /api/todos/:id (Delete & Ownership)", () => {
		it("should delete a todo for its owner", async () => {
			const { token } = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "To be deleted" });

			const todoId = createRes.body.data.id as string;

			const deleteRes = await request(app)
				.delete(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`);

			expect(deleteRes.status).toBe(204);
			expect(deleteRes.text).toBe("");

			const getRes = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`);

			expect(getRes.status).toBe(404);

			const listRes = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${token}`);

			expect(listRes.status).toBe(200);
			expect(listRes.body.data).toEqual([]);
		});

		it("should return 404 when deleting non-existent todo", async () => {
			const { token } = await registerAndGetAuth();

			const response = await request(app)
				.delete(`/api/todos/${randomUUID()}`)
				.set("Authorization", `Bearer ${token}`);

			expect(response.status).toBe(404);
			expect(response.body.message).toBe("Todo not found");
		});

		it("should return 403 and keep todo intact when another user tries to delete", async () => {
			const owner = await registerAndGetAuth();
			const otherUser = await registerAndGetAuth();

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${owner.token}`)
				.send({ title: "Protected task" });

			const todoId = createRes.body.data.id as string;

			const deleteRes = await request(app)
				.delete(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${otherUser.token}`);

			expect(deleteRes.status).toBe(403);
			expect(deleteRes.body.message).toBe("You do not own this Todo");

			const verifyRes = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${owner.token}`);

			expect(verifyRes.status).toBe(200);
			expect(verifyRes.body.data.id).toBe(todoId);
		});
	});

	describe("End-to-End User & Todo Lifecycle", () => {
		it("should support full flow: register -> login -> create -> list -> get -> update -> delete", async () => {
			const email = `e2e-${randomUUID()}@example.com`;
			const password = "secure-password";

			const registerRes = await request(app)
				.post("/api/auth/register")
				.send({ email, password });
			expect(registerRes.status).toBe(201);

			const loginRes = await request(app)
				.post("/api/auth/login")
				.send({ email, password });
			expect(loginRes.status).toBe(200);

			const token = loginRes.body.data.accessToken as string;

			const createRes = await request(app)
				.post("/api/todos")
				.set("Authorization", `Bearer ${token}`)
				.send({ title: "Finish Chặng 3", description: "Write full tests" });
			expect(createRes.status).toBe(201);
			const todoId = createRes.body.data.id as string;

			const listRes = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${token}`);
			expect(listRes.status).toBe(200);
			expect(listRes.body.data).toHaveLength(1);

			const getRes = await request(app)
				.get(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`);
			expect(getRes.status).toBe(200);
			expect(getRes.body.data.title).toBe("Finish Chặng 3");

			const patchRes = await request(app)
				.patch(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`)
				.send({ completed: true });
			expect(patchRes.status).toBe(200);
			expect(patchRes.body.data.completed).toBe(true);

			const deleteRes = await request(app)
				.delete(`/api/todos/${todoId}`)
				.set("Authorization", `Bearer ${token}`);
			expect(deleteRes.status).toBe(204);

			const afterDeleteList = await request(app)
				.get("/api/todos")
				.set("Authorization", `Bearer ${token}`);
			expect(afterDeleteList.status).toBe(200);
			expect(afterDeleteList.body.data).toEqual([]);
		});
	});
});
