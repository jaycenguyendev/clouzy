import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROGRESS,
  STORAGE_KEY,
  loadProgress,
  markCompleted,
  saveProgress,
} from "./progress";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => Array.from(data.keys())[i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, String(v)),
  };
}

function throwingStorage(): Storage {
  const fail = () => {
    throw new Error("blocked");
  };
  return {
    length: 0,
    clear: fail,
    getItem: fail,
    key: fail,
    removeItem: fail,
    setItem: fail,
  };
}

describe("progress", () => {
  it("returns default when empty", () => {
    expect(loadProgress(memoryStorage())).toEqual({ track: null, completed: [] });
  });

  it("round-trips", () => {
    const s = memoryStorage();
    const p = { track: "tech" as const, completed: ["scaling" as const] };
    saveProgress(p, s);
    expect(loadProgress(s)).toEqual(p);
  });

  it("corrupt JSON gives default", () => {
    const s = memoryStorage();
    s.setItem(STORAGE_KEY, "{oops");
    expect(loadProgress(s)).toEqual(DEFAULT_PROGRESS);
  });

  it("unknown values are dropped", () => {
    const s = memoryStorage();
    s.setItem(
      STORAGE_KEY,
      JSON.stringify({ track: "admin", completed: ["scaling", "xyz", "scaling"] }),
    );
    expect(loadProgress(s)).toEqual({ track: null, completed: ["scaling"] });
  });

  it("blocked storage never throws", () => {
    const s = throwingStorage();
    expect(loadProgress(s)).toEqual(DEFAULT_PROGRESS);
    expect(() => saveProgress(DEFAULT_PROGRESS, s)).not.toThrow();
    expect(loadProgress(null)).toEqual(DEFAULT_PROGRESS);
  });

  it("markCompleted is idempotent", () => {
    const p = { track: null, completed: [] as never[] };
    const once = markCompleted(p, "scaling");
    const twice = markCompleted(once, "scaling");
    expect(twice.completed).toEqual(["scaling"]);
    expect(p.completed).toEqual([]);
  });
});
