export type Binding = {
  source: "axis" | "button";
  index: number;
  invert: boolean;
  min: number;
  center: number;
  max: number;
  deadzone: number;
  positions?: 2 | 3;
};
export type Profile = { version: 1; bindings: Record<string, Binding> };
export type Frame = {
  axes: number[];
  buttons: number[];
  connected: boolean;
  id: string;
  mapping: string;
};
export const empty: Frame = {
  axes: [],
  buttons: [],
  connected: false,
  id: "No device connected",
  mapping: "",
};
export const clamp = (n: number) => Math.max(-1, Math.min(1, n));
export function process(raw: number, b: Binding) {
  let n = clamp(
    (raw - b.center) / (raw >= b.center ? b.max - b.center : b.center - b.min),
  );
  if (b.invert) n = -n;
  n =
    Math.abs(n) <= b.deadzone
      ? 0
      : (Math.sign(n) * (Math.abs(n) - b.deadzone)) / (1 - b.deadzone);
  return b.positions === 2
    ? n >= 0
      ? 1
      : -1
    : b.positions === 3
      ? n < -0.33
        ? -1
        : n > 0.33
          ? 1
          : 0
      : n;
}
export function read(f: Frame, b?: Binding) {
  return !f.connected || !b
    ? undefined
    : b.source === "axis"
      ? f.axes[b.index]
      : f.buttons[b.index];
}
export function detect(before: Frame, now: Frame) {
  return [
    ...now.axes.map((v, index) => ({
      source: "axis" as const,
      index,
      delta: Math.abs(v - (before.axes[index] ?? v)),
    })),
    ...now.buttons.map((v, index) => ({
      source: "button" as const,
      index,
      delta: Math.abs(v - (before.buttons[index] ?? v)),
    })),
  ]
    .filter((x) => x.delta > 0.22)
    .sort((a, b) => b.delta - a.delta);
}
export function parseProfile(text: string): Profile {
  const p = JSON.parse(text);
  if (
    p.version !== 1 ||
    !p.bindings ||
    typeof p.bindings !== "object" ||
    Array.isArray(p.bindings) ||
    Object.keys(p.bindings).length > 150
  )
    throw Error("Unsupported profile");
  for (const [key, b] of Object.entries(p.bindings) as [string, Binding][]) {
    if (
      !/^[\w-]{1,40}$/.test(key) ||
      !b ||
      !["axis", "button"].includes(b.source) ||
      !Number.isInteger(b.index) ||
      b.index < 0 ||
      b.index > 127 ||
      typeof b.invert !== "boolean" ||
      ![b.min, b.center, b.max, b.deadzone].every(Number.isFinite) ||
      !(b.min < b.center && b.center < b.max) ||
      b.deadzone < 0 ||
      b.deadzone >= 1 ||
      (b.positions !== undefined && ![2, 3].includes(b.positions))
    )
      throw Error("Invalid mapping or calibration");
  }
  return p;
}
export const binding = (index: number): Binding => ({
  source: "axis",
  index,
  invert: false,
  min: -1,
  center: 0,
  max: 1,
  deadzone: 0.03,
});
export function demo(t: number, gamepad = false): Frame {
  return {
    connected: true,
    id: gamepad ? "Demo · Standard gamepad" : "Demo · Radio channels",
    mapping: gamepad ? "standard" : "",
    axes: [
      Math.sin(t * 0.8) * 0.8,
      Math.cos(t * 0.63) * 0.7,
      Math.sin(t * 0.54) * 0.9,
      Math.cos(t * 0.8) * 0.8,
      Math.sin(t * 0.3),
      Math.round(Math.sin(t * 0.7)),
      Math.cos(t * 0.4),
      Math.round(Math.cos(t * 0.4)),
    ],
    buttons: Array.from({ length: 17 }, (_, i) =>
      !gamepad && i < 6
        ? Number(Math.floor(t / 2) % 6 === i)
        : i === 6 || i === 7
          ? (Math.sin(t + i) + 1) / 2
          : Number(Math.sin(t * 0.8 + i) > 0.85),
    ),
  };
}
