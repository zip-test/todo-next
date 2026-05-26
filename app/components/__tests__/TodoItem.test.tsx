import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "../TodoItem";
import { Todo } from "../TodoApp";

const baseTodo: Todo = {
  id: "test-id-1",
  text: "牛乳を買う",
  completed: false,
  createdAt: 1000000,
};

describe("TodoItem", () => {
  describe("表示", () => {
    it("タスクのテキストが表示される", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    });

    it("未完了タスクに打ち消し線がない", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByText("牛乳を買う")).not.toHaveClass("line-through");
    });

    it("完了済みタスクに打ち消し線がある", () => {
      const completedTodo = { ...baseTodo, completed: true };
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByText("牛乳を買う")).toHaveClass("line-through");
    });

    it("未完了タスクのチェックボックスが未チェック状態である", () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByRole("checkbox")).not.toBeChecked();
    });

    it("完了済みタスクのチェックボックスがチェック済み状態である", () => {
      const completedTodo = { ...baseTodo, completed: true };
      render(
        <TodoItem
          todo={completedTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      expect(screen.getByRole("checkbox")).toBeChecked();
    });
  });

  describe("操作", () => {
    it("チェックボックスをクリックするとonToggleがタスクIDで呼ばれる", async () => {
      const onToggle = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={onToggle}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.click(screen.getByRole("checkbox"));
      expect(onToggle).toHaveBeenCalledTimes(1);
      expect(onToggle).toHaveBeenCalledWith("test-id-1");
    });

    it("削除ボタンをクリックするとonDeleteがタスクIDで呼ばれる", async () => {
      const onDelete = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={onDelete}
          onEdit={vi.fn()}
        />
      );
      await userEvent.click(screen.getByRole("button", { name: "削除" }));
      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onDelete).toHaveBeenCalledWith("test-id-1");
    });
  });

  describe("インライン編集", () => {
    it("テキストをダブルクリックすると編集入力欄が表示される", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      expect(screen.getByRole("textbox", { name: "タスクを編集" })).toBeInTheDocument();
    });

    it("編集中はテキストスパンが非表示になる", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
    });

    it("編集入力欄に現在のテキストが入力済みで表示される", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      expect(screen.getByRole("textbox", { name: "タスクを編集" })).toHaveValue("牛乳を買う");
    });

    it("Enterキーで編集を確定するとonEditが新しいテキストで呼ばれる", async () => {
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Enter}");
      expect(onEdit).toHaveBeenCalledTimes(1);
      expect(onEdit).toHaveBeenCalledWith("test-id-1", "豆乳を買う");
    });

    it("Enterキーで編集確定後に編集モードが終了する", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.type(input, "{Enter}");
      expect(screen.queryByRole("textbox", { name: "タスクを編集" })).not.toBeInTheDocument();
    });

    it("Escapeキーで編集をキャンセルするとonEditが呼ばれない", async () => {
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Escape}");
      expect(onEdit).not.toHaveBeenCalled();
    });

    it("Escapeキーでキャンセル後に元のテキストが表示される", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Escape}");
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    });

    it("テキストを変更せずにEnterを押してもonEditが呼ばれない", async () => {
      const onEdit = vi.fn();
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={onEdit}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      await userEvent.type(screen.getByRole("textbox", { name: "タスクを編集" }), "{Enter}");
      expect(onEdit).not.toHaveBeenCalled();
    });

    it("編集中は削除ボタンが非表示になる", async () => {
      render(
        <TodoItem
          todo={baseTodo}
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onEdit={vi.fn()}
        />
      );
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      expect(screen.queryByRole("button", { name: "削除" })).not.toBeInTheDocument();
    });
  });
});
