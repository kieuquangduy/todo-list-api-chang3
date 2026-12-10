import type { TodoRepository } from "../../../modules/todos/todo.repository.js";
import type {
	Todo,
	UpdateTodoInput,
} from "../../../modules/todos/todo.types.js";

export class InMemoryTodoRepository implements TodoRepository {
	private readonly todos: Todo[] = [];

	async create(todo: Todo): Promise<Todo> {
		this.todos.push(todo);
		return todo;
	}

	async findById(id: string): Promise<Todo | null> {
		const todo = this.todos.find((todo) => todo.id === id);

		return todo ?? null;
	}

	async findByUserId(userId: string): Promise<Todo[]> {
		return this.todos.filter((todo) => todo.userId === userId);
	}

	async update(id: string, data: UpdateTodoInput): Promise<Todo | null> {
		const index = this.todos.findIndex((todo) => todo.id === id);

		if (index === -1) {
			return null;
		}

		const currentTodo = this.todos[index];

		if (!currentTodo) {
			return null;
		}

		const updatedTodo: Todo = {
			...currentTodo,
			...(data.title !== undefined ? { title: data.title } : {}),
			...(data.description !== undefined
				? { description: data.description }
				: {}),
			...(data.completed !== undefined ? { completed: data.completed } : {}),
			updatedAt: new Date(),
		};

		this.todos[index] = updatedTodo;

		return updatedTodo;
	}

	async delete(id: string): Promise<boolean> {
		const index = this.todos.findIndex((todo) => todo.id === id);

		if (index === -1) {
			return false;
		}

		this.todos.splice(index, 1);

		return true;
	}
}
