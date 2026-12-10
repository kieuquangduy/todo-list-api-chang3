import type { Todo, UpdateTodoInput } from "./todo.types.js";

export interface TodoRepository {
	create(todo: Todo): Promise<Todo>;

	findById(id: string): Promise<Todo | null>;

	findByUserId(userId: string): Promise<Todo[]>;

	update(id: string, data: UpdateTodoInput): Promise<Todo | null>;

	delete(id: string): Promise<boolean>;
}
