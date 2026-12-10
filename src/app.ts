import express from "express";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFoundMiddleware } from "./middlewares/not-found.js";
import authRoutes from "./modules/auth/auth.routes.js";
import todoRoutes from "./modules/todos/todo.routes.js";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
	res.status(200).json({
		status: "success",
		message: "Todo List API is running",
	});
});

app.use("/api/auth", authRoutes);

app.use("/api/todos", todoRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

export default app;
