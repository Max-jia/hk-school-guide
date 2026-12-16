"use client";

import { Children, useDeferredValue, useState, useSyncExternalStore, type ReactNode } from "react";

type Entry = { text: string; group: string; tags?: string[] };

// Keep the server-rendered list readable without accepting input before hydration.
const subscribe = () => () => {};
const ready = () => true;
const pending = () => false;

function normalize(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s·．‧.()-]/g, "")
    .replaceAll("栢", "柏")
    .replaceAll("臺", "台");
}

export default function SchoolListSearch({
  entries,
  children,
  label,
  all,
  reset,
  empty,
  unit,
  columns = false,
}: {
  entries: Entry[];
  children: ReactNode;
  label: string;
  all: string;
  reset: string;
  empty: string;
  unit: string;
  columns?: boolean;
}) {
  const interactive = useSyncExternalStore(subscribe, ready, pending);
  const [input, setInput] = useState("");
  const [group, setGroup] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const terms = useDeferredValue(input).trim().split(/\s+/).map(normalize);
  const groups = Array.from(new Set(entries.flatMap((e) => e.group.split("/")))).sort();
  const choices = Array.from(new Set(entries.flatMap((e) => e.tags ?? [])));
  const rows = Children.toArray(children).filter((_, i) => {
    const item = entries[i];
    return (
      (!group || item.group.split("/").includes(group)) &&
      tags.every((tag) => item.tags?.includes(tag)) &&
      terms.every((term) => normalize(item.text).includes(term))
    );
  });
  return (
    <>
      <fieldset
        disabled={!interactive}
        aria-label={label}
        className="my-6 min-w-0 rounded-2xl bg-[var(--p-card)] p-4 border border-[var(--p-gray-300)] disabled:opacity-60"
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="min-w-0 w-full flex-auto rounded-lg border p-2 sm:w-auto"
            type="search"
            placeholder={label}
            aria-label={label}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {groups.length > 1 && (
            <select
              className="rounded-lg border p-2"
              aria-label={all}
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              <option value="">{all}</option>
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="cursor-pointer underline underline-offset-4"
            onClick={() => {
              setInput("");
              setGroup("");
              setTags([]);
            }}
          >
            {reset}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          {choices.map((t) => (
            <label key={t} className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={tags.includes(t)}
                onChange={(e) => setTags(e.target.checked ? [...tags, t] : tags.filter((v) => v !== t))}
              />
              {t}
            </label>
          ))}
          <span role="status" className="font-semibold">
            {rows.length ? rows.length + " / " + entries.length + " " + unit : empty}
          </span>
        </div>
      </fieldset>
      <ul className={columns ? "grid gap-3 sm:grid-cols-2" : "grid gap-4"}>{rows}</ul>
    </>
  );
}
