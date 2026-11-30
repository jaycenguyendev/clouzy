export interface Scheduler {
  request(cb: (nowMs: number) => void): number;
  cancel(id: number): void;
}

export const rafScheduler: Scheduler = {
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id),
};

export function createManualScheduler(): Scheduler & { advance(ms: number): void } {
  let clock = 0;
  let nextId = 1;
  const pending = new Map<number, (nowMs: number) => void>();
  return {
    request(cb) {
      const id = nextId++;
      pending.set(id, cb);
      return id;
    },
    cancel(id) {
      pending.delete(id);
    },
    advance(ms) {
      clock += ms;
      const due = [...pending.values()];
      pending.clear();
      due.forEach((cb) => cb(clock));
    },
  };
}
