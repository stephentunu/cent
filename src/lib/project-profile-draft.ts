import { clientProfileSchema, type ClientProfile } from "@/lib/commercial-documents";

const PROJECT_PROFILE_DRAFT_KEY = "cb-project-profile-draft";

/** Store the active client project profile draft locally in sessionStorage. */
export function saveProjectProfileDraft(profile: ClientProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PROJECT_PROFILE_DRAFT_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or blocked-storage environments cleanly.
  }
}

/** Load and validate a saved client project profile draft if present. */
export function loadProjectProfileDraft(): ClientProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PROJECT_PROFILE_DRAFT_KEY);
    if (!raw) return null;
    const parsed = clientProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Clear any local project profile draft after handoff. */
export function clearProjectProfileDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PROJECT_PROFILE_DRAFT_KEY);
  } catch {
    // Ignore blocked-storage errors.
  }
}
