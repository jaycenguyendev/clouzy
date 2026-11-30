import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressProvider, useProgress } from "./ProgressProvider";
import { STORAGE_KEY } from "./progress";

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

const renders: boolean[] = [];

function Probe() {
  const { progress, hydrated, setTrack } = useProgress();
  renders.push(hydrated);
  return (
    <button onClick={() => setTrack("tech")}>
      {String(hydrated)}:{String(progress.track)}
    </button>
  );
}

describe("ProgressProvider", () => {
  it("hydrated is false on first render and true after mount", () => {
    renders.length = 0;
    render(
      <ProgressProvider storage={memoryStorage()}>
        <Probe />
      </ProgressProvider>,
    );
    expect(renders[0]).toBe(false);
    expect(screen.getByRole("button")).toHaveTextContent("true:null");
  });

  it("setTrack updates progress and writes to storage", () => {
    const storage = memoryStorage();
    render(
      <ProgressProvider storage={storage}>
        <Probe />
      </ProgressProvider>,
    );
    act(() => screen.getByRole("button").click());
    expect(screen.getByRole("button")).toHaveTextContent("true:tech");
    expect(JSON.parse(storage.getItem(STORAGE_KEY)!).track).toBe("tech");
  });
});
