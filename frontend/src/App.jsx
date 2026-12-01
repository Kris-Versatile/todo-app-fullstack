import { useEffect, useMemo, useState } from "react";
import AuthScreen from "./components/AuthScreen.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { apiRequest } from "./lib/api.js";


const filters = ["All tasks", "To do", "Completed"];

function Icon({ name, className = "h-5 w-5" }) {
  const paths = {
    plus: <path d="M12 5v14m-7-7h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function App() {
  const { isAuthenticated, logout, token } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState("");
  const [filter, setFilter] = useState("All tasks");
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      try {
        setLoadingTasks(true);
        setTaskError("");

        const todos = await apiRequest("/todos", { token });

        if (!cancelled) {
          setTasks(
            todos.map((todo) => ({
              id: todo.id,
              title: todo.task,
              done: todo.completed,
              time: "Anytime",
              category: "Personal",
            })),
          );
        }
      } catch (error) {
        if (!cancelled) {
          setTaskError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingTasks(false);
        }
      }
    }

    if (token) {
      loadTasks();
    }

    return () => {
      cancelled = true;
    };
  }, [token]);

  const completedCount = tasks.filter((task) => task.done).length;
  const remainingCount = tasks.length - completedCount;
  const visibleTasks = useMemo(() => {
    if (filter === "To do") return tasks.filter((task) => !task.done);
    if (filter === "Completed") return tasks.filter((task) => task.done);
    return tasks;
  }, [filter, tasks]);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

 async function addTask(event) {
   event.preventDefault();

   const title = newTask.trim();
   if (!title) return;

   try {
     setTaskError("");

     const todo = await apiRequest("/todos", {
       method: "POST",
       token,
       body: { task: title },
     });

     setTasks((currentTasks) => [
       ...currentTasks,
       {
         id: todo.id,
         title: todo.task,
         time: "Anytime",
         category: "Personal",
         done: todo.completed,
       },
     ]);

     setNewTask("");
   } catch (error) {
     setTaskError(error.message);
   }
 }

  async function toggleTask(id) {
    const currentTask = tasks.find((task) => task.id === id);

    if (!currentTask) return;

    try {
      setTaskError("");

      const updatedTodo = await apiRequest(`/todos/${id}`, {
        method: "PATCH",
        token,
        body: {
          completed: !currentTask.done,
        },
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === id ? { ...task, done: updatedTodo.completed } : task,
        ),
      );
    } catch (error) {
      setTaskError(error.message);
    }
  }

  async function deleteTask(id) {
    try {
      setTaskError("");

      await apiRequest(`/todos/${id}`, {
        method: "DELETE",
        token,
      });

      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
    } catch (error) {
      setTaskError(error.message);
    }
  }

  async function clearCompleted() {
    const completedTasks = tasks.filter((task) => task.done);

    try {
      setTaskError("");

      for (const task of completedTasks) {
        await apiRequest(`/todos/${task.id}`, {
          method: "DELETE",
          token,
        });

        setTasks((currentTasks) =>
          currentTasks.filter((item) => item.id !== task.id),
        );
      }
    } catch (error) {
      setTaskError(error.message);
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 flex items-center justify-between">
          <a
            aria-label="Daylight home"
            className="flex items-center gap-2.5"
            href="#"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender text-white shadow-lg shadow-lavender/20">
              <Icon name="sun" className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-ink">
              daylight
            </span>
          </a>
          <button
            onClick={logout}
            type="button"
            className="rounded-full bg-[#f3dfd8] px-4 py-2 text-sm font-semibold text-[#9c6254]"
          >
            Sign out
          </button>
        </header>

        <section className="mb-8">
          <p className="mb-2 text-sm font-medium text-muted">{dateLabel}</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Good morning<span className="text-lavender">.</span>
          </h1>
          <p className="mt-2 text-base text-muted">
            A fresh day, and you&apos;ve got this.
          </p>
        </section>

        <section
          aria-label="Today's progress"
          className="mb-7 overflow-hidden rounded-3xl bg-[#7774e8] p-6 text-white shadow-lg shadow-lavender/20 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/75">
                Your daily progress
              </p>
              <p className="mt-2 text-3xl font-bold">
                {remainingCount} tasks left
              </p>
              <p className="mt-1 text-sm text-white/75">
                {completedCount === 0
                  ? "Every small step counts. Start anywhere."
                  : `You have completed ${completedCount} ${completedCount === 1 ? "task" : "tasks"} today. Nice work!`}
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Icon name="calendar" />
            </div>
          </div>
          <div
            className="mt-6 h-2 overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-valuenow={
              tasks.length
                ? Math.round((completedCount / tasks.length) * 100)
                : 0
            }
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Tasks completed"
          >
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{
                width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs font-medium text-white/75">
            <span>{completedCount} completed</span>
            <span>{tasks.length} total</span>
          </div>
        </section>

        <section
          aria-label="Your tasks"
          className="rounded-3xl border border-[#eff0f5] bg-white p-5 shadow-card sm:p-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink">Your tasks</h2>
              <p className="mt-1 text-sm text-muted">
                {remainingCount} things on your list
              </p>
            </div>
            <div
              aria-label="Filter tasks"
              className="flex gap-1 rounded-xl bg-[#f6f6fa] p-1"
              role="group"
            >
              {filters.map((item) => (
                <button
                  aria-pressed={filter === item}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                    filter === item
                      ? "bg-white text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                  key={item}
                  onClick={() => setFilter(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <form className="mb-5 flex gap-2" onSubmit={addTask}>
            <label className="sr-only" htmlFor="new-task">
              Add a task
            </label>
            <input
              className="min-w-0 flex-1 rounded-xl border border-[#ececf2] bg-[#fbfbfd] px-4 py-3 text-sm text-ink outline-none transition placeholder:text-[#a7aab6] focus:border-lavender focus:ring-4 focus:ring-lavender/10"
              id="new-task"
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="What needs to get done?"
              value={newTask}
            />
            <button
              aria-label="Add task"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lavender text-white transition hover:bg-[#6663d8] focus:outline-none focus:ring-4 focus:ring-lavender/20"
              type="submit"
            >
              <Icon name="plus" />
            </button>
          </form>

          <div className="divide-y divide-[#f1f1f5]">
            {loadingTasks && (
              <p className="py-6 text-center text-sm text-muted">
                Loading tasks...
              </p>
            )}

            {!loadingTasks && taskError && (
              <p className="py-6 text-center text-sm text-red-600">
                {taskError}
              </p>
            )}
            {!loadingTasks &&
              !taskError &&
              visibleTasks.map((task) => (
                <article
                  className="group flex items-center gap-3 py-4 first:pt-1"
                  key={task.id}
                >
                  <button
                    aria-label={
                      task.done
                        ? `Mark ${task.title} as not completed`
                        : `Complete ${task.title}`
                    }
                    aria-pressed={task.done}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      task.done
                        ? "border-lavender bg-lavender text-white"
                        : "border-[#d9dbe5] text-transparent hover:border-lavender"
                    }`}
                    onClick={() => toggleTask(task.id)}
                    type="button"
                  >
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${task.done ? "text-[#a5a8b4] line-through" : "text-ink"}`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                      <span>{task.time}</span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-[#c4c6cf]"
                      />
                      <span>{task.category}</span>
                    </div>
                  </div>
                  <button
                    aria-label={`Delete ${task.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#b2b5c1] opacity-100 transition hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    onClick={() => deleteTask(task.id)}
                    type="button"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </article>
              ))}
            {!loadingTasks && !taskError && visibleTasks.length === 0 && (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-ink">
                  {tasks.length === 0
                    ? "Your list is clear."
                    : "Nothing to see here."}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {tasks.length === 0
                    ? "Add a task whenever you’re ready."
                    : "Try a different filter."}
                </p>
              </div>
            )}
          </div>

          {completedCount > 0 && (
            <div className="mt-3 flex justify-end border-t border-[#f1f1f5] pt-4">
              <button
                className="text-xs font-semibold text-muted transition hover:text-red-500"
                onClick={clearCompleted}
                type="button"
              >
                Clear completed
              </button>
            </div>
          )}
        </section>

        <footer className="py-7 text-center text-xs text-muted">
          One thing at a time. You&apos;re doing great.
        </footer>
      </div>
    </main>
  );
}

export default App;
