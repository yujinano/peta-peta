import React, { useState, useEffect, useCallback } from "react";
import type { Profile, ProfileField } from "@/types";
import { loadStorage, saveStorage } from "@/lib/storage/chromeStorage";
import { createProfileRepository } from "@/lib/storage/profileRepository";
import type { StorageAdapter } from "@/lib/storage/profileRepository";
import { ProfileList } from "@/components/ProfileList";
import { ProfileForm } from "@/components/ProfileForm";
import { FillView } from "@/components/FillView";
import "./App.css";

const adapter: StorageAdapter = { load: loadStorage, save: saveStorage };
const repo = createProfileRepository(adapter);

type Mode = "list" | "create" | "edit" | "fill";

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("list");

  const loadProfiles = useCallback(async () => {
    const all = await repo.getAll();
    setProfiles(all);
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const selectedProfile = profiles.find((p) => p.id === selectedId);

  async function handleCreate(name: string, fields: ProfileField[]) {
    const fieldsWithoutId = fields.map(({ key, value }) => ({ key, value }));
    await repo.create(name, fieldsWithoutId);
    await loadProfiles();
    setMode("list");
  }

  async function handleUpdate(name: string, fields: ProfileField[]) {
    if (!selectedId) return;
    await repo.update(selectedId, { name, fields });
    await loadProfiles();
    setMode("list");
  }

  async function handleDelete(id: string) {
    await repo.remove(id);
    if (selectedId === id) {
      setSelectedId(null);
    }
    await loadProfiles();
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    setMode("edit");
  }

  function handleFill(id: string) {
    setSelectedId(id);
    setMode("fill");
  }

  async function handleImport(imported: Profile[]) {
    await saveStorage({ profiles: imported });
    setSelectedId(null);
    await loadProfiles();
  }

  function handleCancel() {
    setMode("list");
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>peta-peta</h1>
      </header>
      <div className="app-body">
        {mode === "list" && (
          <ProfileList
            profiles={profiles}
            selectedId={selectedId}
            onSelect={handleSelect}
            onDelete={handleDelete}
            onCreate={() => {
              setSelectedId(null);
              setMode("create");
            }}
            onFill={handleFill}
            onImport={handleImport}
          />
        )}
        {mode === "create" && (
          <ProfileForm onSave={handleCreate} onCancel={handleCancel} />
        )}
        {mode === "edit" && selectedProfile && (
          <ProfileForm
            key={selectedProfile.id}
            profile={selectedProfile}
            onSave={handleUpdate}
            onCancel={handleCancel}
          />
        )}
        {mode === "fill" && selectedProfile && (
          <FillView
            key={selectedProfile.id}
            profile={selectedProfile}
            onBack={handleCancel}
          />
        )}
      </div>
    </div>
  );
}

export default App;
