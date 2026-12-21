export type EntryKind = "financial" | "personal" | "reminder";

export interface TonnelEntry {
  id: string;
  kind: EntryKind;
  title: string;
  category: string;
  amount?: string;
  monthIndex: number; // 0..11
  completed: boolean;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  label: string;
  createdAt: string;
}

const ENTRIES_KEY = "tonnel-entries-v1";
const ACTIVITY_KEY = "tonnel-activity-v1";

export function loadEntries(): TonnelEntry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEntries(entries: TonnelEntry[]) {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

export function loadActivity(): ActivityItem[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveActivity(items: ActivityItem[]) {
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function createEntryId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
