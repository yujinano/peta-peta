import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { FieldEditor } from "@/components/FieldEditor";
import type { ProfileField } from "@/types";

describe("FieldEditor", () => {
  let onChange: ReturnType<typeof vi.fn>;

  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    onChange = vi.fn();
    vi.spyOn(crypto, "randomUUID").mockReturnValue(
      "00000000-0000-0000-0000-000000000099",
    );
  });

  it("フィールドが0件の場合、空メッセージを表示する", () => {
    render(<FieldEditor fields={[]} onChange={onChange} />);
    expect(screen.getByText(/フィールドがありません/)).toBeInTheDocument();
  });

  it("フィールドを表示する", () => {
    const fields: ProfileField[] = [
      { id: "1", key: "姓", value: "田中" },
      { id: "2", key: "名", value: "太郎" },
    ];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(4);
    expect(inputs[0]).toHaveValue("姓");
    expect(inputs[1]).toHaveValue("田中");
    expect(inputs[2]).toHaveValue("名");
    expect(inputs[3]).toHaveValue("太郎");
  });

  it("フィールド追加ボタンでフィールドを追加する", () => {
    render(<FieldEditor fields={[]} onChange={onChange} />);
    fireEvent.click(screen.getByText("+ フィールド追加"));

    expect(onChange).toHaveBeenCalledWith([
      { id: "00000000-0000-0000-0000-000000000099", key: "", value: "" },
    ]);
  });

  it("フィールドのキーを変更する", () => {
    const fields: ProfileField[] = [{ id: "1", key: "姓", value: "田中" }];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    fireEvent.change(screen.getByDisplayValue("姓"), {
      target: { value: "氏名" },
    });
    expect(onChange).toHaveBeenCalledWith([
      { id: "1", key: "氏名", value: "田中" },
    ]);
  });

  it("フィールドの値を変更する", () => {
    const fields: ProfileField[] = [{ id: "1", key: "姓", value: "田中" }];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    fireEvent.change(screen.getByDisplayValue("田中"), {
      target: { value: "佐藤" },
    });
    expect(onChange).toHaveBeenCalledWith([
      { id: "1", key: "姓", value: "佐藤" },
    ]);
  });

  it("フィールドを削除する", () => {
    const fields: ProfileField[] = [
      { id: "1", key: "姓", value: "田中" },
      { id: "2", key: "名", value: "太郎" },
    ];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    const deleteButtons = screen.getAllByTitle("削除");
    fireEvent.click(deleteButtons[0]);
    expect(onChange).toHaveBeenCalledWith([
      { id: "2", key: "名", value: "太郎" },
    ]);
  });

  it("フィールドを上に移動する", () => {
    const fields: ProfileField[] = [
      { id: "1", key: "姓", value: "田中" },
      { id: "2", key: "名", value: "太郎" },
    ];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    const upButtons = screen.getAllByTitle("上に移動");
    fireEvent.click(upButtons[1]);
    expect(onChange).toHaveBeenCalledWith([
      { id: "2", key: "名", value: "太郎" },
      { id: "1", key: "姓", value: "田中" },
    ]);
  });

  it("フィールドを下に移動する", () => {
    const fields: ProfileField[] = [
      { id: "1", key: "姓", value: "田中" },
      { id: "2", key: "名", value: "太郎" },
    ];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    const downButtons = screen.getAllByTitle("下に移動");
    fireEvent.click(downButtons[0]);
    expect(onChange).toHaveBeenCalledWith([
      { id: "2", key: "名", value: "太郎" },
      { id: "1", key: "姓", value: "田中" },
    ]);
  });

  it("先頭の上移動ボタンは無効化されている", () => {
    const fields: ProfileField[] = [{ id: "1", key: "姓", value: "田中" }];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    expect(screen.getByTitle("上に移動")).toBeDisabled();
  });

  it("末尾の下移動ボタンは無効化されている", () => {
    const fields: ProfileField[] = [{ id: "1", key: "姓", value: "田中" }];
    render(<FieldEditor fields={fields} onChange={onChange} />);

    expect(screen.getByTitle("下に移動")).toBeDisabled();
  });
});
