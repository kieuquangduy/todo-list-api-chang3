import express from "express";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFoundMiddleware } from "./middlewares/not-found.js";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
	res.status(200).json({
		status: "success",
		message: "Todo List API is running",
	});
});

app.use(notFoundMiddleware);
app.use(errorHandler);

export default app;
