import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthScreen() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        await register({ email, password });

        setMode("login");
        setPassword("");
        setMessage("Account created successfully. Please log in.");
      } else {
        await login({ email, password });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f8f8fc] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg"
      >
        <h1 className="text-2xl font-bold text-ink">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>

        <p className="mt-2 mb-6 text-sm text-muted">
          {mode === "login"
            ? "Sign in to manage your tasks."
            : "Register to get started."}
        </p>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        {message && <p className="mb-4 text-sm text-green-600">{message}</p>}

        <label className="mb-2 block text-sm font-medium">Email address</label>

        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mb-5 w-full rounded-xl border p-3"
          placeholder="you@example.com"
        />

        <label className="mb-2 block text-sm font-medium">Password</label>

        <input
          type="password"
          required
          minLength={mode === "register" ? 12 : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mb-6 w-full rounded-xl border p-3"
          placeholder="Enter your password"
        />

        <button
          disabled={loading}
          className="w-full rounded-xl bg-lavender p-3 font-semibold text-white disabled:opacity-50"
          type="submit"
        >
          {loading
            ? "Please wait..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          {mode === "login"
            ? "Don't have an account? "
            : "Already have an account? "}

          <button
            type="button"
            className="font-semibold text-lavender"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setMessage("");
            }}
          >
            {mode === "login" ? "Register" : "Sign in"}
          </button>
        </p>
      </form>
    </main>
  );
}
