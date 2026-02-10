import type { StorageData } from "@/types";

const STORAGE_KEY = "petapeta";

export async function loadStorage(): Promise<StorageData | null> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] ?? null;
}

export async function saveStorage(data: StorageData): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: data });
}
