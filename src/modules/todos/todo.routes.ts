import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";

import {
	createTodo,
	deleteTodo,
	getTodoById,
	getTodos,
	updateTodo,
} from "./todo.controller.js";

import { createTodoSchema, updateTodoSchema } from "./todo.validation.js";

const router = Router();

// All Todo routes require authentication
router.use(authenticate);

router.post("/", validate(createTodoSchema), createTodo);

router.get("/", getTodos);

router.get("/:id", getTodoById);

router.patch("/:id", validate(updateTodoSchema), updateTodo);

router.delete("/:id", deleteTodo);

export default router;
