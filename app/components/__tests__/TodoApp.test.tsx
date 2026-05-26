import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoApp from "../TodoApp";

const STORAGE_KEY = "todo-next-items";

async function waitForMount() {
  await waitFor(() => screen.getByPlaceholderText("新しいタスクを入力..."));
}

async function addTodo(text: string) {
  await userEvent.type(
    screen.getByPlaceholderText("新しいタスクを入力..."),
    `${text}{Enter}`
  );
}

describe("TodoApp", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("初期表示", () => {
    it("タスクがない場合に空状態メッセージが表示される", async () => {
      render(<TodoApp />);
      await waitForMount();
      expect(
        screen.getByText("タスクがありません。上から追加してください。")
      ).toBeInTheDocument();
    });

    it("追加ボタンが初期状態で無効になっている", async () => {
      render(<TodoApp />);
      await waitForMount();
      expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
    });

    it("フィルターボタンが表示されない（タスクなし）", async () => {
      render(<TodoApp />);
      await waitForMount();
      expect(screen.queryByRole("button", { name: "すべて" })).not.toBeInTheDocument();
    });
  });

  describe("タスクの追加", () => {
    it("追加ボタンで新しいタスクを追加できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await userEvent.type(screen.getByPlaceholderText("新しいタスクを入力..."), "牛乳を買う");
      await userEvent.click(screen.getByRole("button", { name: "追加" }));
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    });

    it("Enterキーで新しいタスクを追加できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("卵を買う");
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
    });

    it("タスク追加後に入力欄がクリアされる", async () => {
      render(<TodoApp />);
      await waitForMount();
      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      await userEvent.type(input, "牛乳を買う{Enter}");
      expect(input).toHaveValue("");
    });

    it("空白のみのテキストではタスクが追加されない", async () => {
      render(<TodoApp />);
      await waitForMount();
      await userEvent.type(screen.getByPlaceholderText("新しいタスクを入力..."), "   ");
      expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
      expect(
        screen.getByText("タスクがありません。上から追加してください。")
      ).toBeInTheDocument();
    });

    it("複数のタスクを追加できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      await addTodo("パンを買う");
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
      expect(screen.getByText("パンを買う")).toBeInTheDocument();
    });
  });

  describe("タスクの完了切り替え", () => {
    it("チェックボックスでタスクを完了状態にできる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      const checkbox = screen.getByRole("checkbox");
      await userEvent.click(checkbox);
      expect(checkbox).toBeChecked();
      expect(screen.getByText("牛乳を買う")).toHaveClass("line-through");
    });

    it("完了状態のタスクを未完了に戻せる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      const checkbox = screen.getByRole("checkbox");
      await userEvent.click(checkbox);
      await userEvent.click(checkbox);
      expect(checkbox).not.toBeChecked();
      expect(screen.getByText("牛乳を買う")).not.toHaveClass("line-through");
    });
  });

  describe("タスクの削除", () => {
    it("削除ボタンで特定のタスクを削除できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      const deleteButtons = screen.getAllByRole("button", { name: "削除" });
      await userEvent.click(deleteButtons[0]);
      expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
    });

    it("全タスク削除後に空状態メッセージが表示される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.click(screen.getByRole("button", { name: "削除" }));
      expect(
        screen.getByText("タスクがありません。上から追加してください。")
      ).toBeInTheDocument();
    });
  });

  describe("フィルター機能", () => {
    beforeEach(async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      // 1件目を完了にする
      const checkboxes = screen.getAllByRole("checkbox");
      await userEvent.click(checkboxes[0]);
    });

    it("「すべて」フィルターで全タスクが表示される", async () => {
      await userEvent.click(screen.getByRole("button", { name: "すべて" }));
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
    });

    it("「未完了」フィルターで未完了タスクのみ表示される", async () => {
      await userEvent.click(screen.getByRole("button", { name: "未完了" }));
      expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
    });

    it("「完了済み」フィルターで完了済みタスクのみ表示される", async () => {
      await userEvent.click(screen.getByRole("button", { name: "完了済み" }));
      expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
      expect(screen.queryByText("卵を買う")).not.toBeInTheDocument();
    });

    it("「未完了」フィルター中に空状態メッセージが「未完了のタスクはありません。」になる", async () => {
      // beforeEachで1件目（牛乳）は完了済みなので、残りの2件目（卵）も完了にする
      const checkboxes = screen.getAllByRole("checkbox");
      await userEvent.click(checkboxes[1]);
      await userEvent.click(screen.getByRole("button", { name: "未完了" }));
      expect(screen.getByText("未完了のタスクはありません。")).toBeInTheDocument();
    });

    it("「完了済み」フィルター中に空状態メッセージが「完了済みのタスクはありません。」になる", async () => {
      await userEvent.click(screen.getByRole("button", { name: "完了済み" }));
      // 完了済みを全削除
      await userEvent.click(screen.getByRole("button", { name: "削除" }));
      expect(screen.getByText("完了済みのタスクはありません。")).toBeInTheDocument();
    });
  });

  describe("未完了件数の表示", () => {
    it("追加したタスク数が未完了件数として表示される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      expect(screen.getByText("2 件残り")).toBeInTheDocument();
    });

    it("タスクを完了にすると未完了件数が減る", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      await userEvent.click(screen.getAllByRole("checkbox")[0]);
      expect(screen.getByText("1 件残り")).toBeInTheDocument();
    });

    it("全タスク完了時に未完了件数が0件になる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.click(screen.getByRole("checkbox"));
      expect(screen.getByText("0 件残り")).toBeInTheDocument();
    });
  });

  describe("完了を削除", () => {
    it("完了済みタスクをまとめて削除できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      await userEvent.click(screen.getAllByRole("checkbox")[0]);
      await userEvent.click(screen.getByRole("button", { name: "完了を削除" }));
      expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
      expect(screen.getByText("卵を買う")).toBeInTheDocument();
    });

    it("未完了タスクが0件のときは「完了を削除」ボタンが表示されない", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      expect(screen.queryByRole("button", { name: "完了を削除" })).not.toBeInTheDocument();
    });
  });

  describe("すべて切り替え", () => {
    it("未完了タスクがある場合、すべて切り替えで全タスクが完了になる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      await userEvent.click(screen.getByRole("button", { name: "すべて完了 / 未完了" }));
      const checkboxes = screen.getAllByRole("checkbox");
      checkboxes.forEach((cb) => expect(cb).toBeChecked());
    });

    it("全タスク完了状態でもう一度押すと全タスクが未完了になる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await addTodo("卵を買う");
      const toggleAll = screen.getByRole("button", { name: "すべて完了 / 未完了" });
      await userEvent.click(toggleAll);
      await userEvent.click(toggleAll);
      const checkboxes = screen.getAllByRole("checkbox");
      checkboxes.forEach((cb) => expect(cb).not.toBeChecked());
    });

    it("タスクがない場合すべて切り替えボタンが表示されない", async () => {
      render(<TodoApp />);
      await waitForMount();
      expect(
        screen.queryByRole("button", { name: "すべて完了 / 未完了" })
      ).not.toBeInTheDocument();
    });
  });

  describe("タスクの編集", () => {
    it("タスクをダブルクリックして新しいテキストに編集できる", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Enter}");
      expect(screen.getByText("豆乳を買う")).toBeInTheDocument();
      expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
    });

    it("編集後もタスクの完了状態が維持される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Enter}");
      expect(screen.getByRole("checkbox")).toBeChecked();
      expect(screen.getByText("豆乳を買う")).toHaveClass("line-through");
    });

    it("タスク編集時にlocalStorageが更新される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.dblClick(screen.getByText("牛乳を買う"));
      const input = screen.getByRole("textbox", { name: "タスクを編集" });
      await userEvent.clear(input);
      await userEvent.type(input, "豆乳を買う{Enter}");
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored[0].text).toBe("豆乳を買う");
      });
    });
  });

  describe("localStorage の永続化", () => {
    it("タスク追加時にlocalStorageへ保存される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored).toHaveLength(1);
        expect(stored[0].text).toBe("牛乳を買う");
        expect(stored[0].completed).toBe(false);
      });
    });

    it("マウント時にlocalStorageからタスクを読み込む", async () => {
      const saved = [
        { id: "saved-id", text: "保存済みタスク", completed: false, createdAt: 1000000 },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      render(<TodoApp />);
      await waitFor(() => {
        expect(screen.getByText("保存済みタスク")).toBeInTheDocument();
      });
    });

    it("タスク完了切り替え時にlocalStorageが更新される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.click(screen.getByRole("checkbox"));
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored[0].completed).toBe(true);
      });
    });

    it("タスク削除時にlocalStorageが更新される", async () => {
      render(<TodoApp />);
      await waitForMount();
      await addTodo("牛乳を買う");
      await userEvent.click(screen.getByRole("button", { name: "削除" }));
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        expect(stored).toHaveLength(0);
      });
    });

    it("localStorageに不正なJSONがある場合でも正常に起動する", async () => {
      localStorage.setItem(STORAGE_KEY, "invalid-json");
      render(<TodoApp />);
      await waitForMount();
      expect(
        screen.getByText("タスクがありません。上から追加してください。")
      ).toBeInTheDocument();
    });
  });
});
