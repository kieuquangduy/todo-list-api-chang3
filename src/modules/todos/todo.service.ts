import { randomUUID } from "node:crypto";

import { AppError } from "../../shared/errors/app-error.js";
import type { TodoRepository } from "./todo.repository.js";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "./todo.types.js";

export class TodoService {
	constructor(private readonly todoRepository: TodoRepository) {}

	async createTodo(userId: string, input: CreateTodoInput): Promise<Todo> {
		const now = new Date();

		const todo: Todo = {
			id: randomUUID(),
			userId,
			title: input.title,
			description: input.description ?? null,
			completed: false,
			createdAt: now,
			updatedAt: now,
		};

		return this.todoRepository.create(todo);
	}

	async getTodos(userId: string): Promise<Todo[]> {
		return this.todoRepository.findByUserId(userId);
	}

	async getTodoById(userId: string, todoId: string): Promise<Todo> {
		const todo = await this.todoRepository.findById(todoId);

		if (!todo) {
			throw new AppError("Todo not found", 404);
		}

		if (todo.userId !== userId) {
			throw new AppError("You do not own this Todo", 403);
		}

		return todo;
	}

	async updateTodo(
		userId: string,
		todoId: string,
		input: UpdateTodoInput,
	): Promise<Todo> {
		const todo = await this.getTodoById(userId, todoId);

		const updatedTodo = await this.todoRepository.update(todo.id, input);

		if (!updatedTodo) {
			throw new AppError("Todo not found", 404);
		}

		return updatedTodo;
	}

	async deleteTodo(userId: string, todoId: string): Promise<void> {
		await this.getTodoById(userId, todoId);

		const deleted = await this.todoRepository.delete(todoId);

		if (!deleted) {
			throw new AppError("Todo not found", 404);
		}
	}
}
