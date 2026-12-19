import { describe, it, expect } from "vitest";
import {
  binding,
  process,
  parseProfile,
  detect,
  demo,
  empty,
  read,
} from "./engine";
describe("interpretation", () => {
  it("calibrates asymmetrical endpoints and clamps", () => {
    const b = { ...binding(0), min: -0.8, max: 0.9, center: 0.1, deadzone: 0 };
    expect(process(-0.8, b)).toBe(-1);
    expect(process(0.9, b)).toBe(1);
    expect(process(0.1, b)).toBe(0);
    expect(process(2, b)).toBe(1);
  });
  it("inverts and applies rescaled deadzone", () => {
    expect(process(0.02, binding(0))).toBe(0);
    const stick = { ...binding(0), deadzone: 0.2 };
    expect(process(0.2, stick)).toBe(0);
    expect(process(0.6, stick)).toBeCloseTo(0.5);
    expect(process(-0.6, stick)).toBeCloseTo(-0.5);
    expect(process(1, { ...binding(0), invert: true })).toBe(-1);
  });
  it("scales the deadzone to each side of an offset center", () => {
    const stick = { ...binding(0), min: -0.75, center: 0.25, max: 0.75, deadzone: 0.25 };
    expect(process(0, stick)).toBe(0);
    expect(process(0.375, stick)).toBe(0);
    expect(process(-0.375, stick)).toBeCloseTo(-0.5);
    expect(process(0.5625, stick)).toBeCloseTo(0.5);
  });
  it("quantizes switches", () => {
    expect(process(0.2, { ...binding(0), positions: 3 })).toBe(0);
    expect(process(-0.8, { ...binding(0), positions: 3 })).toBe(-1);
    expect(process(0.8, { ...binding(0), positions: 2 })).toBe(1);
  });
  it("handles ambiguous candidates and rejects jitter", () => {
    const b = { ...empty, axes: [0, 0, 0], buttons: [0] };
    expect(
      detect(b, { ...b, axes: [0.02, 0.8, -0.9] }).map((c) => c.index),
    ).toEqual([2, 1]);
  });
  it("round trips and rejects malformed profiles", () => {
    const p = { version: 1, bindings: { lx: binding(0) } };
    expect(parseProfile(JSON.stringify(p))).toEqual(p);
    for (const s of [
      "{}",
      "null",
      '{"version":2}',
      '{"version":1,"bindings":{"lx":{}}}',
    ])
      expect(() => parseProfile(s)).toThrow();
    expect(() =>
      parseProfile(
        JSON.stringify({
          version: 1,
          bindings: { lx: { ...binding(0), deadzone: 1 } },
        }),
      ),
    ).toThrow();
  });
  it("clears disconnected values and preserves unknown inputs", () => {
    expect(read(empty, binding(0))).toBeUndefined();
    expect(read({ ...empty, connected: true, axes: [0.7] }, binding(0))).toBe(
      0.7,
    );
  });
  it("demo is deterministic and exercises standard mapping", () => {
    expect(demo(3)).toEqual(demo(3));
    expect(demo(3, true).mapping).toBe("standard");
    expect(demo(3).axes).not.toEqual(demo(4).axes);
  });
});
