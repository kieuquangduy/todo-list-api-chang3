import { randomUUID } from "node:crypto";

import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/app-error.js";
import {
	comparePassword,
	hashPassword,
} from "../../shared/security/password.js";
import { signAccessToken } from "../../shared/security/jwt.js";

import type { UserRepository } from "../users/user.repository.js";
import type { User } from "../users/user.types.js";
import type { LoginInput, RegisterInput } from "./auth.validation.js";

type SafeUser = Omit<User, "password">;

interface AuthResponse {
	user: SafeUser;
	accessToken: string;
}

export class AuthService {
	constructor(private readonly userRepository: UserRepository) {}

	async register(input: RegisterInput): Promise<AuthResponse> {
		const existingUser = await this.userRepository.findByEmail(input.email);

		if (existingUser) {
			throw new AppError("Email already exists", 409);
		}

		const hashedPassword = await hashPassword(input.password);

		const user: User = {
			id: randomUUID(),
			email: input.email,
			password: hashedPassword,
			createdAt: new Date(),
		};

		const createdUser = await this.userRepository.create(user);

		const accessToken = signAccessToken(createdUser.id);

		const { password: _, ...safeUser } = createdUser;

		return {
			user: safeUser,
			accessToken,
		};
	}
	async login(input: LoginInput): Promise<AuthResponse> {
		const user = await this.userRepository.findByEmail(input.email);

		if (!user) {
			throw new AppError("Invalid email or password", 401);
		}

		const isPasswordValid = await comparePassword(
			input.password,
			user.password,
		);

		if (!isPasswordValid) {
			throw new AppError("Invalid email or password", 401);
		}

		const accessToken = signAccessToken(user.id);

		const { password: _, ...safeUser } = user;

		return {
			user: safeUser,
			accessToken,
		};
	}
}
