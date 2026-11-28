import { schoolDecisionForProfile, schoolDecisionForReport } from "./school-decision-facts";

export type ShortlistKind = "primary" | "kindergarten" | "secondary";

export type ShortlistEntry = {
  id: string;
  name: string;
  kind: ShortlistKind;
  href?: string;
  routes?: string[];
  addedAt: number;
};

export const SHORTLIST_KEY = "hksg_shortlist_v1";
export const SHORTLIST_CHANGE_EVENT = "hksg:shortlist-change";
const MAX_SHORTLIST_SIZE = 60;

export function shortlistId(kind: ShortlistKind, name: string): string {
  return `${kind}:${name.trim()}`;
}

export function shortlistSchool(entry: Pick<ShortlistEntry, "kind" | "href">) {
  if (entry.kind !== "kindergarten") return undefined;
  const decision = schoolDecisionForProfile(entry.href) ??
    schoolDecisionForReport(entry.href?.match(/^\/(?:cn\/)?reports\/([^/?#]+)\/?$/)?.[1]);
  return decision && "profile" in decision ? decision : undefined;
}

export function readShortlist(): ShortlistEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(SHORTLIST_KEY) || "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    const entries = new Map<string, ShortlistEntry>();
    for (const entry of raw.filter(isShortlistEntry)) {
      const school = shortlistSchool(entry);
      const canonical = school ? {
        ...entry, name: school.name, id: `${entry.kind}:edb:${school.number}`, href: school.profile,
      } : entry;
      if (!entries.has(canonical.id)) entries.set(canonical.id, canonical);
    }
    return [...entries.values()].slice(0, MAX_SHORTLIST_SIZE);
  } catch {
    return [];
  }
}

export function writeShortlist(entries: ShortlistEntry[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(entries.slice(0, MAX_SHORTLIST_SIZE)));
  window.dispatchEvent(new Event(SHORTLIST_CHANGE_EVENT));
}

export function matchesShortlistEntry(stored: ShortlistEntry, entry: Pick<ShortlistEntry, "kind" | "name" | "href">) {
  const school = shortlistSchool(entry);
  const savedSchool = shortlistSchool(stored);
  if ((school || savedSchool) && stored.href && entry.href) return school?.number === savedSchool?.number;
  return stored.kind === entry.kind && (stored.id === shortlistId(entry.kind, entry.name) || Boolean(entry.href && stored.href === entry.href));
}

export function toggleShortlist(entry: Omit<ShortlistEntry, "id" | "addedAt">): ShortlistEntry[] {
  const current = readShortlist();
  const id = shortlistId(entry.kind, entry.name);
  const exists = current.some((item) => matchesShortlistEntry(item, entry));
  const next = exists
    ? current.filter((item) => !matchesShortlistEntry(item, entry))
    : [{ ...entry, id, addedAt: Date.now() }, ...current];
  writeShortlist(next);
  return next;
}

function isShortlistEntry(value: unknown): value is ShortlistEntry {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ShortlistEntry>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    item.name.trim().length > 0 &&
    (item.kind === "primary" || item.kind === "kindergarten" || item.kind === "secondary") &&
    typeof item.addedAt === "number" &&
    (item.href === undefined || typeof item.href === "string") &&
    (item.routes === undefined || (Array.isArray(item.routes) && item.routes.every((route) => typeof route === "string")))
  );
}
