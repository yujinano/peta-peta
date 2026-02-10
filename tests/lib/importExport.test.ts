import { describe, it, expect } from "vitest";
import { exportProfiles, parseImportData } from "@/lib/importExport";
import type { Profile } from "@/types";

const profiles: Profile[] = [
  {
    id: "1",
    name: "自宅用",
    fields: [
      { id: "f1", key: "name", value: "テスト太郎" },
      { id: "f2", key: "email", value: "test@example.com" },
    ],
    createdAt: 1000,
    updatedAt: 1000,
  },
  {
    id: "2",
    name: "会社用",
    fields: [{ id: "f3", key: "name", value: "テスト次郎" }],
    createdAt: 2000,
    updatedAt: 2000,
  },
];

describe("importExport", () => {
  describe("exportProfiles", () => {
    it("プロファイルをJSON文字列にエクスポートする", () => {
      const json = exportProfiles(profiles);
      const parsed = JSON.parse(json);
      expect(parsed.version).toBe(1);
      expect(parsed.profiles).toHaveLength(2);
      expect(parsed.profiles[0].name).toBe("自宅用");
    });

    it("空のプロファイル配列をエクスポートできる", () => {
      const json = exportProfiles([]);
      const parsed = JSON.parse(json);
      expect(parsed.version).toBe(1);
      expect(parsed.profiles).toHaveLength(0);
    });
  });

  describe("parseImportData", () => {
    it("正しいJSONをパースする", () => {
      const json = exportProfiles(profiles);
      const result = parseImportData(json);
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe("自宅用");
      expect(result[0].fields).toHaveLength(2);
    });

    it("versionフィールドなしでもパースできる", () => {
      const json = JSON.stringify({ profiles });
      const result = parseImportData(json);
      expect(result).toHaveLength(2);
    });

    it("不正なJSONでエラーを投げる", () => {
      expect(() => parseImportData("{invalid}")).toThrow("JSONの形式が正しくありません");
    });

    it("オブジェクトでないデータでエラーを投げる", () => {
      expect(() => parseImportData('"string"')).toThrow("データの形式が正しくありません");
    });

    it("profilesフィールドがない場合エラーを投げる", () => {
      expect(() => parseImportData('{"data": []}')).toThrow("プロファイルデータが見つかりません");
    });

    it("プロファイルにidがない場合エラーを投げる", () => {
      const json = JSON.stringify({ profiles: [{ name: "テスト" }] });
      expect(() => parseImportData(json)).toThrow("プロファイルの形式が正しくありません");
    });

    it("プロファイルにnameがない場合エラーを投げる", () => {
      const json = JSON.stringify({ profiles: [{ id: "1" }] });
      expect(() => parseImportData(json)).toThrow("プロファイルの形式が正しくありません");
    });

    it("fieldsが配列でない場合エラーを投げる", () => {
      const json = JSON.stringify({ profiles: [{ id: "1", name: "テスト", fields: "invalid" }] });
      expect(() => parseImportData(json)).toThrow("フィールドデータの形式が正しくありません");
    });
  });
});
