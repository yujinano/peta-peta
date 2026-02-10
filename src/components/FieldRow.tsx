import React from "react";
import type { ProfileField } from "@/types";

interface FieldRowProps {
  field: ProfileField;
  index: number;
  total: number;
  onChange: (id: string, key: string, value: string) => void;
  onRemove: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export function FieldRow({
  field,
  index,
  total,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: FieldRowProps) {
  return (
    <div className="field-row">
      <input
        type="text"
        className="field-key"
        placeholder="フィールド名"
        value={field.key}
        onChange={(e) => onChange(field.id, e.target.value, field.value)}
      />
      <input
        type="text"
        className="field-value"
        placeholder="値"
        value={field.value}
        onChange={(e) => onChange(field.id, field.key, e.target.value)}
      />
      <button
        type="button"
        className="btn-icon"
        disabled={index === 0}
        onClick={() => onMoveUp(index)}
        title="上に移動"
      >
        ▲
      </button>
      <button
        type="button"
        className="btn-icon"
        disabled={index === total - 1}
        onClick={() => onMoveDown(index)}
        title="下に移動"
      >
        ▼
      </button>
      <button
        type="button"
        className="btn-icon btn-delete"
        onClick={() => onRemove(field.id)}
        title="削除"
      >
        ✕
      </button>
    </div>
  );
}
