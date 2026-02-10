import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ProfileForm } from "@/components/ProfileForm";
import type { Profile } from "@/types";

describe("ProfileForm", () => {
  let onSave: ReturnType<typeof vi.fn>;
  let onCancel: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onSave = vi.fn();
    onCancel = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it("新規モードで「新規プロファイル」と表示する", () => {
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    expect(screen.getByText("新規プロファイル")).toBeInTheDocument();
  });

  it("編集モードで「プロファイル編集」と表示する", () => {
    const profile: Profile = {
      id: "1",
      name: "テスト",
      fields: [],
      createdAt: 1000,
      updatedAt: 1000,
    };
    render(
      <ProfileForm profile={profile} onSave={onSave} onCancel={onCancel} />,
    );
    expect(screen.getByText("プロファイル編集")).toBeInTheDocument();
  });

  it("編集モードでプロファイル名が入力済み", () => {
    const profile: Profile = {
      id: "1",
      name: "テスト",
      fields: [],
      createdAt: 1000,
      updatedAt: 1000,
    };
    render(
      <ProfileForm profile={profile} onSave={onSave} onCancel={onCancel} />,
    );
    expect(screen.getByDisplayValue("テスト")).toBeInTheDocument();
  });

  it("保存ボタンで名前とフィールドをコールバックに渡す", () => {
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    fireEvent.change(screen.getByLabelText("プロファイル名"), {
      target: { value: "新しいプロファイル" },
    });
    fireEvent.click(screen.getByText("保存"));
    expect(onSave).toHaveBeenCalledWith("新しいプロファイル", []);
  });

  it("名前が空の場合、エラーメッセージを表示する", () => {
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    fireEvent.click(screen.getByText("保存"));
    expect(
      screen.getByText("プロファイル名を入力してください"),
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("スペースのみの名前もバリデーションエラーになる", () => {
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    fireEvent.change(screen.getByLabelText("プロファイル名"), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByText("保存"));
    expect(
      screen.getByText("プロファイル名を入力してください"),
    ).toBeInTheDocument();
  });

  it("キャンセルボタンでonCancelが呼ばれる", () => {
    render(<ProfileForm onSave={onSave} onCancel={onCancel} />);
    fireEvent.click(screen.getByText("キャンセル"));
    expect(onCancel).toHaveBeenCalled();
  });
});
