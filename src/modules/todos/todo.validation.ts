import { z } from "zod";

export const createTodoSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(1, "Title is required")
			.max(200, "Title must not exceed 200 characters"),

		description: z
			.string()
			.trim()
			.max(1000, "Description must not exceed 1000 characters")
			.optional(),
	})
	.strict();

export const updateTodoSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(1, "Title cannot be empty")
			.max(200, "Title must not exceed 200 characters")
			.optional(),

		description: z
			.string()
			.trim()
			.max(1000, "Description must not exceed 1000 characters")
			.nullable()
			.optional(),

		completed: z.boolean().optional(),
	})
	.strict()
	.refine(
		(data) => Object.keys(data).length > 0,
		"At least one field must be provided",
	);

export type CreateTodoRequest = z.infer<typeof createTodoSchema>;
export type UpdateTodoRequest = z.infer<typeof updateTodoSchema>;
