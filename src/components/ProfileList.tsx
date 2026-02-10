import React, { useState } from "react";
import type { Profile } from "@/types";
import { ConfirmDialog } from "./ConfirmDialog";
import "./ProfileList.css";

interface ProfileListProps {
  profiles: Profile[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
  onFill: (id: string) => void;
}

export function ProfileList({
  profiles,
  selectedId,
  onSelect,
  onDelete,
  onCreate,
  onFill,
}: ProfileListProps) {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  function handleDeleteConfirm() {
    if (deleteTargetId) {
      onDelete(deleteTargetId);
      setDeleteTargetId(null);
    }
  }

  return (
    <div className="profile-list">
      <div className="profile-list-header">
        <h2>プロファイル一覧</h2>
        <button type="button" className="btn-primary" onClick={onCreate}>
          + 新規作成
        </button>
      </div>
      {profiles.length === 0 ? (
        <p className="profile-list-empty">
          プロファイルがありません。「+ 新規作成」で作成してください。
        </p>
      ) : (
        <ul className="profile-items">
          {profiles.map((profile) => (
            <li
              key={profile.id}
              className={`profile-item ${profile.id === selectedId ? "selected" : ""}`}
            >
              <button
                type="button"
                className="profile-item-name"
                onClick={() => onSelect(profile.id)}
              >
                {profile.name}
              </button>
              <button
                type="button"
                className="btn-fill"
                onClick={() => onFill(profile.id)}
                title="入力"
              >
                入力
              </button>
              <button
                type="button"
                className="btn-icon btn-delete"
                onClick={() => setDeleteTargetId(profile.id)}
                title="削除"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {deleteTargetId && (
        <ConfirmDialog
          message="このプロファイルを削除しますか？"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}
    </div>
  );
}
