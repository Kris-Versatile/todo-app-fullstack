import * as todoRepository from "../repositories/todo.repository.js";

// Get all todos (admin)
export function getAllTodos() {
  return todoRepository.findAll();
}

// Get todos belonging to a user
export function getTodosByUser(userId) {
  return todoRepository.findAllByUser(userId);
}

// Get one todo
export function getTodoById(id, userId) {
  return todoRepository.findById(id, userId);
}

// Create todo
export function createTodo(task, userId) {
  return todoRepository.create({ userId, task });
}

// Update todo
export function updateTodo(id, updates, userId) {
  return todoRepository.update({
    id,
    userId,
    task: updates.task,
    completed: updates.completed
  });
}

// Delete todo
export function deleteTodo(id, userId) {
  return todoRepository.remove(id, userId);
}