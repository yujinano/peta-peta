import React, { useState, useEffect } from "react";
import type { Profile, ProfileField, FillResult, ScanResult } from "@/types";
import "./FillView.css";

interface FillViewProps {
  profile: Profile;
  onBack: () => void;
}

type FieldStatus = "idle" | "success" | "error";

interface FieldState {
  id: string;
  key: string;
  value: string;
  status: FieldStatus;
  matched: boolean;
}

async function sendMessageToTab<T>(message: unknown): Promise<T> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    throw new Error("アクティブなタブが見つかりません");
  }
  return chrome.tabs.sendMessage(tab.id, message);
}

export function FillView({ profile, onBack }: FillViewProps) {
  const [fieldStates, setFieldStates] = useState<FieldState[]>(() =>
    profile.fields.map((f) => ({
      id: f.id,
      key: f.key,
      value: f.value,
      status: "idle" as FieldStatus,
      matched: false,
    })),
  );
  const [scanDone, setScanDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    scanFields();
  }, []);

  async function scanFields() {
    try {
      const result = await sendMessageToTab<ScanResult>({ action: "SCAN_FIELDS" });
      const foundSet = new Set(result.foundFields);
      setFieldStates((prev) =>
        prev.map((f) => ({ ...f, matched: foundSet.has(f.key) })),
      );
      setScanDone(true);
      setError(null);
    } catch {
      setError("ページとの通信に失敗しました。ページを再読み込みしてください。");
      setScanDone(true);
    }
  }

  async function handleFillAll() {
    setError(null);
    try {
      const fields: ProfileField[] = fieldStates.map((f) => ({
        id: f.id,
        key: f.key,
        value: f.value,
      }));
      const result = await sendMessageToTab<FillResult>({
        action: "FILL_ALL",
        fields,
      });
      const errorKeys = new Set(
        result.errors.map((e) => {
          const match = e.match(/: (.+)$/);
          return match ? match[1] : "";
        }),
      );
      setFieldStates((prev) =>
        prev.map((f) => ({
          ...f,
          status: errorKeys.has(f.key) ? "error" : "success",
        })),
      );
    } catch {
      setError("入力に失敗しました。ページを再読み込みしてください。");
    }
  }

  async function handleFillField(field: FieldState) {
    setError(null);
    try {
      const result = await sendMessageToTab<FillResult>({
        action: "FILL_FIELD",
        field: { id: field.id, key: field.key, value: field.value },
      });
      setFieldStates((prev) =>
        prev.map((f) =>
          f.id === field.id
            ? { ...f, status: result.success ? "success" : "error" }
            : f,
        ),
      );
    } catch {
      setFieldStates((prev) =>
        prev.map((f) => (f.id === field.id ? { ...f, status: "error" } : f)),
      );
    }
  }

  function handleHighlight(key: string) {
    sendMessageToTab({ action: "HIGHLIGHT_FIELD", key }).catch(() => {});
  }

  function handleClearHighlight() {
    sendMessageToTab({ action: "CLEAR_HIGHLIGHT" }).catch(() => {});
  }

  const matchedCount = fieldStates.filter((f) => f.matched).length;

  return (
    <div className="fill-view">
      <div className="fill-view-header">
        <button type="button" className="btn-back" onClick={onBack}>
          ← 戻る
        </button>
        <h2>{profile.name}</h2>
      </div>

      {error && <p className="fill-error">{error}</p>}

      {scanDone && (
        <div className="fill-scan-result">
          <span>
            マッチ: {matchedCount} / {fieldStates.length} フィールド
          </span>
          <button
            type="button"
            className="btn-primary btn-fill-all"
            onClick={handleFillAll}
          >
            一括入力
          </button>
        </div>
      )}

      <ul className="fill-field-list">
        {fieldStates.map((field) => (
          <li
            key={field.id}
            className={`fill-field-item ${field.status}`}
            onMouseEnter={() => handleHighlight(field.key)}
            onMouseLeave={handleClearHighlight}
            onFocus={() => handleHighlight(field.key)}
            onBlur={handleClearHighlight}
          >
            <div className="fill-field-info">
              <span className="fill-field-key">{field.key}</span>
              <span className="fill-field-value">{field.value}</span>
            </div>
            <div className="fill-field-actions">
              {field.status === "success" && (
                <span className="fill-status-icon status-ok" title="入力済み">OK</span>
              )}
              {field.status === "error" && (
                <span className="fill-status-icon status-ng" title="入力失敗">NG</span>
              )}
              <button
                type="button"
                className="btn-fill-field"
                onClick={() => handleFillField(field)}
              >
                入力
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
