import React, { useState } from "react";
import type { Profile, ProfileField } from "@/types";
import { FieldEditor } from "./FieldEditor";
import "./ProfileForm.css";

interface ProfileFormProps {
  profile?: Profile;
  onSave: (name: string, fields: ProfileField[]) => void;
  onCancel: () => void;
}

export function ProfileForm({ profile, onSave, onCancel }: ProfileFormProps) {
  const [name, setName] = useState(profile?.name ?? "");
  const [fields, setFields] = useState<ProfileField[]>(
    profile?.fields ?? [],
  );
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("プロファイル名を入力してください");
      return;
    }
    setError("");
    onSave(trimmed, fields);
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <h2>{profile ? "プロファイル編集" : "新規プロファイル"}</h2>
      <div className="form-group">
        <label htmlFor="profile-name">プロファイル名</label>
        <input
          id="profile-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例: 自宅用、会社用"
        />
        {error && <p className="form-error">{error}</p>}
      </div>
      <FieldEditor fields={fields} onChange={setFields} />
      <div className="form-actions">
        <button type="submit" className="btn-primary">
          保存
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          キャンセル
        </button>
      </div>
    </form>
  );
}
