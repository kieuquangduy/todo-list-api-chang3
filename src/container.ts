import { InMemoryUserRepository } from "./infrastructure/database/in-memory/in-memory-user.repository.js";
import { UserService } from "./modules/users/user.service.js";
import { AuthService } from "./modules/auth/auth.service.js";
const userRepository = new InMemoryUserRepository();
const userService = new UserService(userRepository);
const authService = new AuthService(userRepository);
export const container = {
	userService,
	authService,
};
