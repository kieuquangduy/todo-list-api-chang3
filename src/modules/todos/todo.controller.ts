import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";

import { container } from "../../container.js";
import { AppError } from "../../shared/errors/app-error.js";

import type {
	CreateTodoRequest,
	UpdateTodoRequest,
} from "./todo.validation.js";

const getUserId = (userId: string | undefined): string => {
	if (!userId) {
		throw new AppError("Authentication required", 401);
	}

	return userId;
};

const getTodoId = (todoId: string | string[] | undefined): string => {
	if (typeof todoId !== "string" || todoId.trim().length === 0) {
		throw new AppError("Invalid todo id", 400);
	}

	return todoId;
};

export const createTodo: RequestHandler<
	ParamsDictionary,
	unknown,
	CreateTodoRequest
> = async (req, res) => {
	const userId = getUserId(req.user?.userId);

	const todo = await container.todoService.createTodo(userId, req.body);

	res.status(201).json({
		status: "success",
		data: todo,
	});
};

export const getTodos: RequestHandler = async (req, res) => {
	const userId = getUserId(req.user?.userId);

	const todos = await container.todoService.getTodos(userId);

	res.status(200).json({
		status: "success",
		data: todos,
	});
};

export const getTodoById: RequestHandler = async (req, res) => {
	const userId = getUserId(req.user?.userId);
	const todoId = getTodoId(req.params.id);

	const todo = await container.todoService.getTodoById(userId, todoId);

	res.status(200).json({
		status: "success",
		data: todo,
	});
};

export const updateTodo: RequestHandler<
	ParamsDictionary,
	unknown,
	UpdateTodoRequest
> = async (req, res) => {
	const userId = getUserId(req.user?.userId);
	const todoId = getTodoId(req.params.id);

	const todo = await container.todoService.updateTodo(userId, todoId, req.body);

	res.status(200).json({
		status: "success",
		data: todo,
	});
};

export const deleteTodo: RequestHandler = async (req, res) => {
	const userId = getUserId(req.user?.userId);
	const todoId = getTodoId(req.params.id);

	await container.todoService.deleteTodo(userId, todoId);

	res.status(204).send();
};
