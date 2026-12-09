import { InMemoryUserRepository } from "./infrastructure/database/in-memory/in-memory-user.repository.js";
import { UserService } from "./modules/users/user.service.js";

const userRepository = new InMemoryUserRepository();
const userService = new UserService(userRepository);

export const container = {
	userService,
};
