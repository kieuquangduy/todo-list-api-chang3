export interface Todo {
	id: string;
	userId: string;
	title: string;
	description: string | null;
	completed: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export interface CreateTodoInput {
	title: string;
	description?: string | undefined;
}

export interface UpdateTodoInput {
	title?: string | undefined;
	description?: string | null | undefined;
	completed?: boolean | undefined;
}
