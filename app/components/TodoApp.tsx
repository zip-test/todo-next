"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import TodoItem from "./TodoItem";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "todo-next-items";

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setTodos(JSON.parse(stored));
      } catch {
        // ignore parse errors
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, mounted]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
    ]);
    setInput("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const editTodo = (id: string, text: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const toggleAll = () => {
    const allCompleted = todos.every((t) => t.completed);
    setTodos((prev) => prev.map((t) => ({ ...t, completed: !allCompleted })));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") addTodo();
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  const filterLabels: { key: Filter; label: string }[] = [
    { key: "all", label: "すべて" },
    { key: "active", label: "未完了" },
    { key: "completed", label: "完了済み" },
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center pt-16 pb-24 px-4">
      <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-8 tracking-tight">
        TODO リスト
      </h1>

      {/* 入力エリア */}
      <div className="w-full max-w-lg flex gap-2 mb-4">
        {todos.length > 0 && (
          <button
            onClick={toggleAll}
            className="text-gray-400 dark:text-gray-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors text-lg px-1"
            aria-label="すべて完了 / 未完了"
            title="すべて切り替え"
          >
            ❯
          </button>
        )}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="新しいタスクを入力..."
          className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm text-base"
        />
        <button
          onClick={addTodo}
          disabled={!input.trim()}
          className="px-5 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 text-white font-semibold rounded-xl transition-colors shadow-sm"
        >
          追加
        </button>
      </div>

      {/* TODO リスト */}
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            {filter === "all"
              ? "タスクがありません。上から追加してください。"
              : filter === "active"
              ? "未完了のタスクはありません。"
              : "完了済みのタスクはありません。"}
          </div>
        ) : (
          <ul>
            {filtered.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))}
          </ul>
        )}

        {/* フッター */}
        {todos.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-850">
            <span>{activeCount} 件残り</span>

            <div className="flex gap-1">
              {filterLabels.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    filter === key
                      ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 font-medium"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className="hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                完了を削除
              </button>
            )}
          </div>
        )}
      </div>

      {todos.length > 0 && (
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-600">
          全 {todos.length} 件 / 完了 {completedCount} 件
        </p>
      )}
    </div>
  );
}
