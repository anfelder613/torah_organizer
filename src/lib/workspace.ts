// Client-side store for "My Torah Workspace" (saved links, learning plan, reminders).
// Data lives ONLY in the visitor's browser (localStorage) — no backend, no accounts,
// nothing written to the public repo. Export/Import (JSON) is the backup/sync path.
// Imported from <script> tags in src/pages/workspace/**, never from frontmatter.

export type SavedLink = {
  id: string;
  title: string;
  url: string;
  note?: string;
  folderId?: string; // undefined = "Unfiled"
  createdAt: string;
};

export type LinkFolder = {
  id: string;
  name: string;
};

export type Priority = "high" | "medium" | "low";
export type Status = "todo" | "doing" | "done";

export type PlanItem = {
  id: string;
  title: string;
  date?: string; // YYYY-MM-DD
  priority: Priority;
  status: Status;
  url?: string;
  notes?: string;
};

export type Reminder = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  note?: string;
  done: boolean;
};

export type Workspace = {
  version: 1;
  links: SavedLink[];
  folders: LinkFolder[];
  plan: PlanItem[];
  reminders: Reminder[];
};

const KEY = "torah-workspace-v1";

const empty = (): Workspace => ({ version: 1, links: [], folders: [], plan: [], reminders: [] });

export function load(): Workspace {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    return normalize(data);
  } catch {
    return empty();
  }
}

/** Coerce stored/imported data into a Workspace. Fields added later (e.g. `folders`)
 *  default to empty, so older saves and exports keep working. */
export function normalize(data: any): Workspace {
    return {
      version: 1,
      links: Array.isArray(data?.links) ? data.links : [],
      folders: Array.isArray(data?.folders) ? data.folders : [],
      plan: Array.isArray(data?.plan) ? data.plan : [],
      reminders: Array.isArray(data?.reminders) ? data.reminders : [],
    };
}

export function save(ws: Workspace) {
  localStorage.setItem(KEY, JSON.stringify(ws));
}

/** Load, mutate, save in one step. */
export function update(fn: (ws: Workspace) => void): Workspace {
  const ws = load();
  fn(ws);
  save(ws);
  return ws;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Only allow http(s) links to be rendered as hrefs. */
export const safeUrl = (u?: string) => (u && /^https?:\/\//i.test(u.trim()) ? u.trim() : "");

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const fmtDate = (iso?: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

export function downloadFile(name: string, content: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---- Calendar (.ics) export, so the phone's own calendar does the notifying ----

const icsEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

function icsEvent(r: Reminder): string {
  const d = r.date.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VEVENT", `UID:${r.id}@torah-organizer`, `DTSTAMP:${stamp}`];
  if (r.time) {
    const t = r.time.replace(":", "") + "00";
    lines.push(`DTSTART:${d}T${t}`, "DURATION:PT30M");
  } else {
    // All-day event; end date is exclusive.
    const [y, m, day] = r.date.split("-").map(Number);
    const next = new Date(y, m - 1, day + 1);
    const end = `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, "0")}${String(next.getDate()).padStart(2, "0")}`;
    lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${end}`);
  }
  lines.push(`SUMMARY:${icsEscape(r.title)}`);
  if (r.note) lines.push(`DESCRIPTION:${icsEscape(r.note)}`);
  lines.push(
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(r.title)}`,
    // Timed: alert at the start time. All-day: alert at 9:00 that morning.
    r.time ? "TRIGGER:PT0M" : "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT"
  );
  return lines.join("\r\n");
}

export function remindersToICS(list: Reminder[]): string {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Torah Organizer//My Workspace//EN", "CALSCALE:GREGORIAN", ...list.map(icsEvent), "END:VCALENDAR"].join("\r\n");
}

/** Count of not-done reminders due today or earlier — shown on the nav tab. */
export function dueCount(ws: Workspace = load()): number {
  const t = todayISO();
  return ws.reminders.filter((r) => !r.done && r.date <= t).length;
}
