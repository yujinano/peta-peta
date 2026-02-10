import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { FillView } from "@/components/FillView";
import type { Profile } from "@/types";

const profile: Profile = {
  id: "p1",
  name: "テスト用プロファイル",
  fields: [
    { id: "f1", key: "name", value: "テスト太郎" },
    { id: "f2", key: "email", value: "test@example.com" },
    { id: "f3", key: "address", value: "東京都渋谷区" },
  ],
  createdAt: 1000,
  updatedAt: 1000,
};

describe("FillView", () => {
  let onBack: ReturnType<typeof vi.fn>;
  let mockSendMessage: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onBack = vi.fn();
    mockSendMessage = vi.fn();
    (chrome.tabs as any).query = vi.fn().mockResolvedValue([{ id: 1 }]);
    (chrome.tabs as any).sendMessage = mockSendMessage;
  });

  afterEach(() => {
    cleanup();
  });

  it("プロファイル名を表示する", async () => {
    mockSendMessage.mockResolvedValue({ foundFields: [] });
    render(<FillView profile={profile} onBack={onBack} />);
    expect(screen.getByText("テスト用プロファイル")).toBeInTheDocument();
  });

  it("フィールド一覧を表示する", async () => {
    mockSendMessage.mockResolvedValue({ foundFields: [] });
    render(<FillView profile={profile} onBack={onBack} />);
    expect(screen.getByText("name")).toBeInTheDocument();
    expect(screen.getByText("email")).toBeInTheDocument();
    expect(screen.getByText("address")).toBeInTheDocument();
  });

  it("戻るボタンでonBackが呼ばれる", async () => {
    mockSendMessage.mockResolvedValue({ foundFields: [] });
    render(<FillView profile={profile} onBack={onBack} />);
    fireEvent.click(screen.getByText("← 戻る"));
    expect(onBack).toHaveBeenCalled();
  });

  it("スキャン結果でマッチ数を表示する", async () => {
    mockSendMessage.mockResolvedValue({ foundFields: ["name", "email"] });
    render(<FillView profile={profile} onBack={onBack} />);
    await waitFor(() => {
      expect(screen.getByText(/マッチ: 2 \/ 3/)).toBeInTheDocument();
    });
  });

  it("一括入力ボタンでFILL_ALLメッセージを送信する", async () => {
    mockSendMessage
      .mockResolvedValueOnce({ foundFields: ["name", "email"] })
      .mockResolvedValueOnce({
        success: true,
        filledCount: 3,
        totalCount: 3,
        errors: [],
      });

    render(<FillView profile={profile} onBack={onBack} />);
    await waitFor(() => {
      expect(screen.getByText("一括入力")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("一括入力"));
    await waitFor(() => {
      expect(mockSendMessage).toHaveBeenCalledWith(1, {
        action: "FILL_ALL",
        fields: profile.fields,
      });
    });
  });

  it("一括入力成功でOKステータスが表示される", async () => {
    mockSendMessage
      .mockResolvedValueOnce({ foundFields: ["name"] })
      .mockResolvedValueOnce({
        success: true,
        filledCount: 3,
        totalCount: 3,
        errors: [],
      });

    render(<FillView profile={profile} onBack={onBack} />);
    await waitFor(() => {
      expect(screen.getByText("一括入力")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("一括入力"));
    await waitFor(() => {
      const okIcons = screen.getAllByText("OK");
      expect(okIcons.length).toBe(3);
    });
  });

  it("個別入力ボタンでFILL_FIELDメッセージを送信する", async () => {
    mockSendMessage
      .mockResolvedValueOnce({ foundFields: ["name"] })
      .mockResolvedValueOnce({
        success: true,
        filledCount: 1,
        totalCount: 1,
        errors: [],
      });

    render(<FillView profile={profile} onBack={onBack} />);
    await waitFor(() => {
      expect(screen.getByText("一括入力")).toBeInTheDocument();
    });

    const fillButtons = screen.getAllByText("入力");
    fireEvent.click(fillButtons[0]);
    await waitFor(() => {
      expect(mockSendMessage).toHaveBeenCalledWith(1, {
        action: "FILL_FIELD",
        field: { id: "f1", key: "name", value: "テスト太郎" },
      });
    });
  });

  it("通信エラー時にエラーメッセージを表示する", async () => {
    mockSendMessage.mockRejectedValue(new Error("通信エラー"));
    render(<FillView profile={profile} onBack={onBack} />);
    await waitFor(() => {
      expect(
        screen.getByText(/ページとの通信に失敗しました/),
      ).toBeInTheDocument();
    });
  });
});
