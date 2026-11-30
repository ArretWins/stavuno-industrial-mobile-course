// This identifier scopes on-device records; it is not an account or a credential.
export const DEVICE_WORKSPACE_ID = "stavuno-course-device";
export const DEVICE_DATABASE_NAME = "stavuno-course-device.db";
export const DEVICE_LEGACY_STATE_KEY = "@stavuno-course-device/state/v1";

// Only the separate reference backend and worker portal use cloud identity.
export function courseMobileCloudEnabled(): boolean {
  return false;
}

export function deviceStartRoute(selectedProjectId?: string): "Today" | "Projects" {
  return selectedProjectId ? "Today" : "Projects";
}
