import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import {
  DEVICE_DATABASE_NAME,
  DEVICE_LEGACY_STATE_KEY,
  DEVICE_WORKSPACE_ID,
  deviceStartRoute,
} from "../src/domain/deviceWorkspace";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getItem: vi.fn().mockResolvedValue(null),
  removeItem: vi.fn(),
  load: vi.fn(),
  save: vi.fn(),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
vi.mock("react-native-url-polyfill/auto", () => ({}));
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: { getItem: mocks.getItem, removeItem: mocks.removeItem },
}));
vi.mock("../src/services/sqliteStore", () => ({
  loadStateFromSqlite: mocks.load,
  saveStateToSqlite: mocks.save,
  clearStateFromSqlite: vi.fn(),
}));
afterEach(() => vi.unstubAllEnvs());

it("never initializes a cloud session, even with environment values", async () => {
  vi.stubEnv("EXPO_PUBLIC_SUPABASE_URL", "https://demo.invalid");
  vi.stubEnv("EXPO_PUBLIC_SUPABASE_ANON_KEY", "not-a-key");
  const { supabase, isSupabaseConfigured } = await import("../src/services/supabase");
  expect(supabase).toBeNull();
  expect(isSupabaseConfigured).toBe(false);
  expect(mocks.createClient).not.toHaveBeenCalled();
});

it("opens projects when empty and restores a saved project after hydration", async () => {
  let saved: unknown;
  mocks.save.mockImplementation(async (state) => { saved = structuredClone(state); });
  mocks.load.mockImplementation(async () => saved);
  const { LocalStore } = await import("../src/services/localStore");
  const first = new LocalStore();
  expect(deviceStartRoute((await first.hydrate()).selectedProjectId)).toBe("Projects");
  await first.update((state) => ({
    ...state,
    activeUserId: DEVICE_WORKSPACE_ID,
    selectedProjectId: "demo",
    projects: [{
      id: "demo", ownerId: DEVICE_WORKSPACE_ID, name: "Test", location: "Bratislava",
      status: "active", createdAt: "2026-11-30", updatedAt: "2026-11-30",
    }],
  }));
  const restored = await new LocalStore().hydrate();
  expect(restored.projects[0]?.name).toBe("Test");
  expect(restored.activeUserId).toBe(DEVICE_WORKSPACE_ID);
  expect(deviceStartRoute(restored.selectedProjectId)).toBe("Today");
  expect(mocks.getItem).toHaveBeenCalledWith(DEVICE_LEGACY_STATE_KEY);
});

it("uses the device provider and a database separate from previous accounts", () => {
  const app = readFileSync("App.tsx", "utf8");
  expect(app).toContain("<DeviceWorkspaceProvider>");
  expect(app).not.toContain('name="Auth"');
  expect(app).not.toContain("<AuthProvider>");
  expect(readFileSync("src/services/sqliteStore.ts", "utf8"))
    .toContain("const DATABASE_NAME = DEVICE_DATABASE_NAME");
  expect(DEVICE_DATABASE_NAME).not.toBe("stavebny-dennik.db");
  expect(DEVICE_LEGACY_STATE_KEY).not.toBe("@stavebny-dennik/state/v1");
});
