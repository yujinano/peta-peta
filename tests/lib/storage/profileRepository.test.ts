import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  createProfileRepository,
  type StorageAdapter,
} from "@/lib/storage/profileRepository";
import type { Profile } from "@/types";

function createInMemoryAdapter(): StorageAdapter & {
  data: { profiles: Profile[] } | null;
} {
  const adapter = {
    data: null as { profiles: Profile[] } | null,
    async load() {
      return adapter.data;
    },
    async save(data: { profiles: Profile[] }) {
      adapter.data = structuredClone(data);
    },
  };
  return adapter;
}

describe("profileRepository", () => {
  let adapter: ReturnType<typeof createInMemoryAdapter>;
  let repo: ReturnType<typeof createProfileRepository>;

  beforeEach(() => {
    adapter = createInMemoryAdapter();
    repo = createProfileRepository(adapter);
    vi.spyOn(crypto, "randomUUID").mockReturnValue(
      "00000000-0000-0000-0000-000000000001",
    );
  });

  describe("getAll", () => {
    it("ストレージが空の場合、空配列を返す", async () => {
      const result = await repo.getAll();
      expect(result).toEqual([]);
    });

    it("保存済みプロファイルを返す", async () => {
      await repo.create("テスト", []);
      const result = await repo.getAll();
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("テスト");
    });
  });

  describe("getById", () => {
    it("存在するプロファイルを返す", async () => {
      const created = await repo.create("テスト", []);
      const result = await repo.getById(created.id);
      expect(result).toBeDefined();
      expect(result!.name).toBe("テスト");
    });

    it("存在しないIDの場合undefinedを返す", async () => {
      const result = await repo.getById("nonexistent");
      expect(result).toBeUndefined();
    });
  });

  describe("create", () => {
    it("プロファイルを作成できる", async () => {
      const profile = await repo.create("新規プロファイル", [
        { key: "姓", value: "田中" },
        { key: "名", value: "太郎" },
      ]);

      expect(profile.name).toBe("新規プロファイル");
      expect(profile.fields).toHaveLength(2);
      expect(profile.fields[0].key).toBe("姓");
      expect(profile.fields[0].value).toBe("田中");
      expect(profile.fields[0].id).toBeDefined();
      expect(profile.createdAt).toBeGreaterThan(0);
      expect(profile.updatedAt).toBe(profile.createdAt);
    });

    it("作成したプロファイルがストレージに保存される", async () => {
      await repo.create("テスト", []);
      expect(adapter.data!.profiles).toHaveLength(1);
    });
  });

  describe("update", () => {
    it("プロファイル名を更新できる", async () => {
      const created = await repo.create("元の名前", []);
      const updated = await repo.update(created.id, { name: "新しい名前" });
      expect(updated.name).toBe("新しい名前");
      expect(updated.updatedAt).toBeGreaterThanOrEqual(created.updatedAt);
    });

    it("フィールドを更新できる", async () => {
      const created = await repo.create("テスト", [
        { key: "姓", value: "田中" },
      ]);
      const newFields = [
        { ...created.fields[0], value: "佐藤" },
      ];
      const updated = await repo.update(created.id, { fields: newFields });
      expect(updated.fields[0].value).toBe("佐藤");
    });

    it("存在しないIDの場合エラーを投げる", async () => {
      await expect(
        repo.update("nonexistent", { name: "テスト" }),
      ).rejects.toThrow("Profile not found");
    });
  });

  describe("remove", () => {
    it("プロファイルを削除できる", async () => {
      const created = await repo.create("テスト", []);
      await repo.remove(created.id);
      const all = await repo.getAll();
      expect(all).toHaveLength(0);
    });

    it("存在しないIDの場合エラーを投げる", async () => {
      await expect(repo.remove("nonexistent")).rejects.toThrow(
        "Profile not found",
      );
    });
  });
});
