import type { UserRepository } from "../../../modules/users/user.repository.js";
import type { User } from "../../../modules/users/user.types.js";

export class InMemoryUserRepository implements UserRepository {
	private readonly users: User[] = [];

	async findById(id: string): Promise<User | null> {
		const user = this.users.find((user) => user.id === id);

		return user ?? null;
	}

	async findByEmail(email: string): Promise<User | null> {
		const user = this.users.find((user) => user.email === email);

		return user ?? null;
	}
	async create(user: User): Promise<User> {
		this.users.push(user);

		return user;
	}
}
