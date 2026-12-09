import type { User } from "./user.types.js";

export interface UserRepository {
	findById(id: string): Promise<User | null>;

	findByEmail(email: string): Promise<User | null>;

	create(user: User): Promise<User>;
}
