import type { Profile } from "@/types";

export interface ExportData {
  version: 1;
  profiles: Profile[];
}

export function exportProfiles(profiles: Profile[]): string {
  const data: ExportData = { version: 1, profiles };
  return JSON.stringify(data, null, 2);
}

export function downloadJson(json: string, filename: string): void {
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("ファイルの読み込みに失敗しました"));
    reader.readAsText(file);
  });
}

export function parseImportData(json: string): Profile[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("JSONの形式が正しくありません");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("データの形式が正しくありません");
  }

  const data = parsed as Record<string, unknown>;

  if (!Array.isArray(data.profiles)) {
    throw new Error("プロファイルデータが見つかりません");
  }

  for (const profile of data.profiles) {
    if (typeof profile.id !== "string" || typeof profile.name !== "string") {
      throw new Error("プロファイルの形式が正しくありません");
    }
    if (!Array.isArray(profile.fields)) {
      throw new Error("フィールドデータの形式が正しくありません");
    }
  }

  return data.profiles as Profile[];
}
