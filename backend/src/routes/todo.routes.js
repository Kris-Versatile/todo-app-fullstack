import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
  validateCreateTodo,
  validateUpdateTodo,
} from "../middleware/todoValidation.js";

import {
  getAllTodos,
  getMyTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from "../controllers/todo.controller.js";

// Create router first
const router = express.Router();

// Admin-only listing
router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("admin"),
  getAllTodos
);

// Authenticated routes
router.get("/", authenticate, getMyTodos);

router.get("/:id", authenticate, getTodoById);

router.post(
  "/",
  authenticate,
  validateCreateTodo,
  createTodo
);

router.patch(
  "/:id",
  authenticate,
  validateUpdateTodo,
  updateTodo
);

router.delete("/:id", authenticate, deleteTodo);

export default router;