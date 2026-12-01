import express from "express";
import helmet from "helmet";
import cors from "cors";

import todoRoutes from "./routes/todo.routes.js";

import authRoutes from "./routes/auth.routes.js";

import { notFoundHandler } from "./middleware/notFound.js";

import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());

const clientOrigin =
    process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({
    origin: clientOrigin,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

//allow the vite frontend to call this API during local development
app.use(express.json());

app.use("/auth", authRoutes);

app.use("/todos", todoRoutes);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;