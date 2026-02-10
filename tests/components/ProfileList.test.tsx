import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ProfileList } from "@/components/ProfileList";
import type { Profile } from "@/types";

const profiles: Profile[] = [
  { id: "1", name: "自宅用", fields: [], createdAt: 1000, updatedAt: 1000 },
  { id: "2", name: "会社用", fields: [], createdAt: 2000, updatedAt: 2000 },
];

describe("ProfileList", () => {
  let onSelect: ReturnType<typeof vi.fn>;
  let onDelete: ReturnType<typeof vi.fn>;
  let onCreate: ReturnType<typeof vi.fn>;
  let onFill: ReturnType<typeof vi.fn>;
  let onImport: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onSelect = vi.fn();
    onDelete = vi.fn();
    onCreate = vi.fn();
    onFill = vi.fn();
    onImport = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it("プロファイル一覧を表示する", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    expect(screen.getByText("自宅用")).toBeInTheDocument();
    expect(screen.getByText("会社用")).toBeInTheDocument();
  });

  it("0件の場合、空メッセージを表示する", () => {
    render(
      <ProfileList
        profiles={[]}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    expect(screen.getByText(/プロファイルがありません/)).toBeInTheDocument();
  });

  it("プロファイルを選択するとonSelectが呼ばれる", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    fireEvent.click(screen.getByText("自宅用"));
    expect(onSelect).toHaveBeenCalledWith("1");
  });

  it("新規作成ボタンでonCreateが呼ばれる", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    fireEvent.click(screen.getByText("+ 新規作成"));
    expect(onCreate).toHaveBeenCalled();
  });

  it("削除ボタンで確認ダイアログが表示される", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    const deleteButtons = screen.getAllByTitle("削除");
    fireEvent.click(deleteButtons[0]);
    expect(
      screen.getByText("このプロファイルを削除しますか？"),
    ).toBeInTheDocument();
  });

  it("確認ダイアログで削除を実行する", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    const deleteButtons = screen.getAllByTitle("削除");
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getByText("削除"));
    expect(onDelete).toHaveBeenCalledWith("1");
  });

  it("確認ダイアログでキャンセルすると削除されない", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    const deleteButtons = screen.getAllByTitle("削除");
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getByText("キャンセル"));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("入力ボタンでonFillが呼ばれる", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    const fillButtons = screen.getAllByTitle("入力");
    fireEvent.click(fillButtons[0]);
    expect(onFill).toHaveBeenCalledWith("1");
  });

  it("エクスポートボタンが表示される", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    expect(screen.getByText("エクスポート")).toBeInTheDocument();
  });

  it("インポートボタンが表示される", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    expect(screen.getByText("インポート")).toBeInTheDocument();
  });

  it("プロファイルが0件の場合エクスポートボタンが無効になる", () => {
    render(
      <ProfileList
        profiles={[]}
        selectedId={null}
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    expect(screen.getByText("エクスポート")).toBeDisabled();
  });

  it("選択中のプロファイルにselectedクラスが付く", () => {
    render(
      <ProfileList
        profiles={profiles}
        selectedId="1"
        onSelect={onSelect}
        onDelete={onDelete}
        onCreate={onCreate}
        onFill={onFill}
        onImport={onImport}
      />,
    );
    const item = screen.getByText("自宅用").closest(".profile-item");
    expect(item).toHaveClass("selected");
  });
});
