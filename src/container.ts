import { InMemoryTodoRepository } from "./infrastructure/database/in-memory/in-memory-todo.repository.js";
import { InMemoryUserRepository } from "./infrastructure/database/in-memory/in-memory-user.repository.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { TodoService } from "./modules/todos/todo.service.js";
import { UserService } from "./modules/users/user.service.js";

const userRepository = new InMemoryUserRepository();
const todoRepository = new InMemoryTodoRepository();

const userService = new UserService(userRepository);
const authService = new AuthService(userRepository);
const todoService = new TodoService(todoRepository);
export const container = {
	userService,
	authService,
	todoService,
};
