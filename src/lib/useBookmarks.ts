"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "yt_insightx_saved_ids_v1";
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY_IDS;

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedList;
    cachedRaw = raw;
    if (!raw) {
      cachedList = EMPTY_IDS;
      return cachedList;
    }
    const parsed = JSON.parse(raw);
    cachedList = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_IDS;
    return cachedList;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

export function useBookmarks() {
  const savedIds = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const toggleBookmark = useCallback((videoId: string) => {
    if (typeof window === "undefined") return;
    const current = getSnapshot();
    const exists = current.includes(videoId);
    const next = exists
      ? current.filter((id) => id !== videoId)
      : [...current, videoId];
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedList = next;
    notify();
  }, []);

  const clearBookmarks = useCallback(() => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedList = EMPTY_IDS;
    notify();
  }, []);

  return { savedIds, toggleBookmark, clearBookmarks };
}
