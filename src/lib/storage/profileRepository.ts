import type { Profile, ProfileField } from "@/types";
import { generateId } from "@/lib/utils/generateId";

export interface StorageAdapter {
  load(): Promise<{ profiles: Profile[] } | null>;
  save(data: { profiles: Profile[] }): Promise<void>;
}

export function createProfileRepository(adapter: StorageAdapter) {
  async function getAll(): Promise<Profile[]> {
    const data = await adapter.load();
    return data?.profiles ?? [];
  }

  async function getById(id: string): Promise<Profile | undefined> {
    const profiles = await getAll();
    return profiles.find((p) => p.id === id);
  }

  async function create(
    name: string,
    fields: Omit<ProfileField, "id">[],
  ): Promise<Profile> {
    const profiles = await getAll();
    const now = Date.now();
    const profile: Profile = {
      id: generateId(),
      name,
      fields: fields.map((f) => ({ ...f, id: generateId() })),
      createdAt: now,
      updatedAt: now,
    };
    profiles.push(profile);
    await adapter.save({ profiles });
    return profile;
  }

  async function update(
    id: string,
    updates: { name?: string; fields?: ProfileField[] },
  ): Promise<Profile> {
    const profiles = await getAll();
    const index = profiles.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error(`Profile not found: ${id}`);
    }
    const profile = profiles[index];
    const updated: Profile = {
      ...profile,
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.fields !== undefined && { fields: updates.fields }),
      updatedAt: Date.now(),
    };
    profiles[index] = updated;
    await adapter.save({ profiles });
    return updated;
  }

  async function remove(id: string): Promise<void> {
    const profiles = await getAll();
    const filtered = profiles.filter((p) => p.id !== id);
    if (filtered.length === profiles.length) {
      throw new Error(`Profile not found: ${id}`);
    }
    await adapter.save({ profiles: filtered });
  }

  return { getAll, getById, create, update, remove };
}
