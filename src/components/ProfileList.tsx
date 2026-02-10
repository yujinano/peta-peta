import React, { useRef, useState } from "react";
import type { Profile } from "@/types";
import {
  exportProfiles,
  downloadJson,
  readFileAsText,
  parseImportData,
} from "@/lib/importExport";
import { ConfirmDialog } from "./ConfirmDialog";
import "./ProfileList.css";

interface ProfileListProps {
  profiles: Profile[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
  onFill: (id: string) => void;
  onImport: (profiles: Profile[]) => void;
}

export function ProfileList({
  profiles,
  selectedId,
  onSelect,
  onDelete,
  onCreate,
  onFill,
  onImport,
}: ProfileListProps) {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleDeleteConfirm() {
    if (deleteTargetId) {
      onDelete(deleteTargetId);
      setDeleteTargetId(null);
    }
  }

  function handleExport() {
    const json = exportProfiles(profiles);
    downloadJson(json, "peta-peta-profiles.json");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await readFileAsText(file);
      const imported = parseImportData(text);
      onImport(imported);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "インポートに失敗しました");
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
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
      <div className="profile-list-actions">
        <button type="button" className="btn-secondary btn-small" onClick={handleExport} disabled={profiles.length === 0}>
          エクスポート
        </button>
        <button type="button" className="btn-secondary btn-small" onClick={() => fileInputRef.current?.click()}>
          インポート
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportFile}
          style={{ display: "none" }}
        />
      </div>
      {importError && <p className="import-error">{importError}</p>}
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
