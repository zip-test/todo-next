"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Todo } from "./TodoApp";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const inputRef = useRef<HTMLInputElement>(null);

  const startEditing = () => {
    setEditText(todo.text);
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const commitEdit = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== todo.text) {
      onEdit(todo.id, trimmed);
    }
    setEditText(trimmed || todo.text);
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditText(todo.text);
    setEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") commitEdit();
    if (e.key === "Escape") cancelEdit();
  };

  return (
    <li className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700 group">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        disabled={editing}
        className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600 accent-indigo-500 cursor-pointer flex-shrink-0"
      />

      {editing ? (
        <input
          ref={inputRef}
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitEdit}
          aria-label="タスクを編集"
          className="flex-1 text-base bg-transparent border-b-2 border-indigo-400 outline-none text-gray-800 dark:text-gray-100 py-0.5"
        />
      ) : (
        <span
          onDoubleClick={startEditing}
          title="ダブルクリックで編集"
          className={`flex-1 text-base break-all cursor-text ${
            todo.completed
              ? "line-through text-gray-400 dark:text-gray-500"
              : "text-gray-800 dark:text-gray-100"
          }`}
        >
          {todo.text}
        </span>
      )}

      {!editing && (
        <button
          onClick={() => onDelete(todo.id)}
          className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 text-xl leading-none flex-shrink-0"
          aria-label="削除"
        >
          ×
        </button>
      )}
    </li>
  );
}
