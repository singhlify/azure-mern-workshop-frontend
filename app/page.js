"use client";

import { useState, useEffect } from "react";

// Read the API base URL from environment, or fall back to localhost
const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export default function Home() {
  // ── State ──────────────────────────────────────────────────────────
  // todos[]  → the list from the backend
  // title    → the text in the input field
  // loading  → true while any fetch is in progress
  // error    → error message string (or empty)
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Fetch all todos ────────────────────────────────────────────────
  // Called on mount AND after every create / update / delete so the
  // list always reflects the backend (no optimistic updates).
  async function fetchTodos() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/todos`);
      const json = await res.json();
      if (json.success) {
        setTodos(json.data);
      } else {
        setError("Failed to load todos");
      }
    } catch {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  }

  // Fetch once when the page first loads
  useEffect(() => {
    fetchTodos();
  }, []);

  // ── Add a new todo ─────────────────────────────────────────────────
  // Sends a POST, then refreshes the list from the server.
  async function addTodo() {
    const trimmed = title.trim();
    if (!trimmed) return; // ignore empty input
    setLoading(true);
    setError("");
    try {
      await fetch(`${API}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      setTitle(""); // clear the input
      await fetchTodos(); // refresh list
    } catch {
      setError("Failed to add todo");
      setLoading(false);
    }
  }

  // ── Toggle completed ──────────────────────────────────────────────
  // Sends a PATCH to flip isCompleted, then refreshes.
  async function toggleTodo(id, currentStatus) {
    setLoading(true);
    setError("");
    try {
      await fetch(`${API}/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !currentStatus }),
      });
      await fetchTodos();
    } catch {
      setError("Failed to update todo");
      setLoading(false);
    }
  }

  // ── Delete a todo ─────────────────────────────────────────────────
  // Sends a DELETE, then refreshes.
  async function deleteTodo(id) {
    setLoading(true);
    setError("");
    try {
      await fetch(`${API}/api/todos/${id}`, { method: "DELETE" });
      await fetchTodos();
    } catch {
      setError("Failed to delete todo");
      setLoading(false);
    }
  }

  // ── UI ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      {/* Centered card container */}
      <div className="mx-auto w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          Todo App
        </h1>

        {/* ── Add todo form ─────────────────────────────────────── */}
        <div className="mb-6 flex gap-2">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            disabled={loading}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm
                       placeholder-gray-400 outline-none focus:border-blue-500
                       focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            onClick={addTodo}
            disabled={loading || !title.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white
                       hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add
          </button>
        </div>

        {/* ── Error message ─────────────────────────────────────── */}
        {error && (
          <p className="mb-4 text-center text-sm text-red-600">{error}</p>
        )}

        {/* ── Loading indicator ─────────────────────────────────── */}
        {loading && (
          <p className="mb-4 text-center text-sm text-gray-500">Loading…</p>
        )}

        {/* ── Todo list ─────────────────────────────────────────── */}
        {todos.length === 0 && !loading ? (
          <p className="text-center text-sm text-gray-400">
            No todos yet. Add one above!
          </p>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo._id}
                className="flex items-center gap-3 rounded-lg border border-gray-100
                           bg-gray-50 px-3 py-2"
              >
                {/* Checkbox toggles completion */}
                <input
                  type="checkbox"
                  checked={todo.isCompleted}
                  onChange={() => toggleTodo(todo._id, todo.isCompleted)}
                  disabled={loading}
                  className="h-4 w-4 accent-blue-600"
                />

                {/* Todo title — line-through + muted when completed */}
                <span
                  className={`flex-1 text-sm ${
                    todo.isCompleted
                      ? "text-gray-400 line-through"
                      : "text-gray-700"
                  }`}
                >
                  {todo.title}
                </span>

                {/* Delete button */}
                <button
                  onClick={() => deleteTodo(todo._id)}
                  disabled={loading}
                  className="rounded px-2 py-1 text-xs text-red-500
                             hover:bg-red-50 hover:text-red-700
                             disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
