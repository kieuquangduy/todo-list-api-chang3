import { AppError } from "../../shared/errors/app-error.js";
import type { UserRepository } from "./user.repository.js";
import type { User } from "./user.types.js";

export class UserService {
	constructor(private readonly userRepository: UserRepository) {}

	async createUser(user: User): Promise<User> {
		const existingUser = await this.userRepository.findByEmail(user.email);

		if (existingUser) {
			throw new AppError("User with this email already exists", 409);
		}
		return this.userRepository.create(user);
	}

	async getUserById(id: string): Promise<User> {
		const user = await this.userRepository.findById(id);

		if (!user) {
			throw new AppError("User not found", 404);
		}
		return user;
	}
}
