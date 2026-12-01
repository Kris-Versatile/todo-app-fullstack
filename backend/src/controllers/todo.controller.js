import * as todoService from "../services/todo.service.js";

function getTodoId(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({
      message: "Invalid todo ID",
    });

    return null;
  }

  return id;
}

// GET all todos belonging to the logged-in user
export async function getMyTodos(req, res, next) {
  try {
    const todos = await todoService.getTodosByUser(req.user.id);

    return res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
}

// GET all todos (admin)
export async function getAllTodos(req, res, next) {
  try {
    const todos = await todoService.getAllTodos();

    return res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
}

// GET single todo
export async function getTodoById(req, res, next) {
  try {
    const id = getTodoId(req, res);
    if (id === null) return;

    const todo = await todoService.getTodoById(id, req.user.id);

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    return res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
}

// CREATE todo
export async function createTodo(req, res, next) {
  try {
    const newTodo = await todoService.createTodo(
      req.body.task,
      req.user.id
    );

    return res.status(201).json(newTodo);
  } catch (error) {
    next(error);
  }
}

// UPDATE todo
export async function updateTodo(req, res, next) {
  try {
    const id = getTodoId(req, res);
    if (id === null) return;

    const updatedTodo = await todoService.updateTodo(
      id,
      req.body,
      req.user.id
    );

    if (!updatedTodo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    return res.status(200).json(updatedTodo);
  } catch (error) {
    next(error);
  }
}

// DELETE todo
export async function deleteTodo(req, res, next) {
  try {
    const id = getTodoId(req, res);
    if (id === null) return;

    const deleted = await todoService.deleteTodo(id, req.user.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}