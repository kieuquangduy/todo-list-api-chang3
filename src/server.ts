import app from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, (error?: Error) => {
	if (error) {
		return;
	}

	console.log(`Server running at http://localhost:${env.PORT}`);
});

server.on("error", (error: Error) => {
	console.error("Failed to start server:", error);
	process.exitCode = 1;
});
