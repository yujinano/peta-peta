import React from "react";
import type { ProfileField } from "@/types";
import { generateId } from "@/lib/utils/generateId";
import { FieldRow } from "./FieldRow";
import "./FieldEditor.css";

interface FieldEditorProps {
  fields: ProfileField[];
  onChange: (fields: ProfileField[]) => void;
}

export function FieldEditor({ fields, onChange }: FieldEditorProps) {
  function handleAdd() {
    onChange([...fields, { id: generateId(), key: "", value: "" }]);
  }

  function handleChange(id: string, key: string, value: string) {
    onChange(fields.map((f) => (f.id === id ? { ...f, key, value } : f)));
  }

  function handleRemove(id: string) {
    onChange(fields.filter((f) => f.id !== id));
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    const next = [...fields];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  }

  function handleMoveDown(index: number) {
    if (index === fields.length - 1) return;
    const next = [...fields];
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    onChange(next);
  }

  return (
    <div className="field-editor">
      <div className="field-editor-header">
        <h3>フィールド</h3>
        <button type="button" className="btn-add" onClick={handleAdd}>
          + フィールド追加
        </button>
      </div>
      {fields.length === 0 && (
        <p className="field-editor-empty">
          フィールドがありません。「+ フィールド追加」で追加してください。
        </p>
      )}
      {fields.map((field, index) => (
        <FieldRow
          key={field.id}
          field={field}
          index={index}
          total={fields.length}
          onChange={handleChange}
          onRemove={handleRemove}
          onMoveUp={handleMoveUp}
          onMoveDown={handleMoveDown}
        />
      ))}
    </div>
  );
}
