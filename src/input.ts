import { useSyncExternalStore } from "react";
import { demo, empty } from "./engine";
let frame = empty,
  devices: Gamepad[] = [],
  demoOn = false,
  gamepad = false,
  selected = 0,
  last = 0;
const listeners = new Set<() => void>();
function tick(t: number) {
  if (t - last > 30) {
    last = t;
    devices =
      typeof navigator.getGamepads === "function"
        ? Array.from(navigator.getGamepads()).filter((g): g is Gamepad => !!g)
        : [];
    const d = devices.find((g) => g.index === selected);
    frame = document.hidden
      ? empty
      : demoOn
        ? demo(t / 1000, gamepad)
        : d
          ? {
              axes: [...d.axes],
              buttons: d.buttons.map((b) => b.value),
              connected: true,
              id: d.id,
              mapping: d.mapping,
            }
          : empty;
    listeners.forEach((fn) => fn());
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
export function useInput() {
  const f = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => frame,
  );
  return {
    frame: f,
    devices,
    demoOn,
    setDemo: (v: boolean) => {
      demoOn = v;
    },
    select: (v: number) => {
      selected = v;
      demoOn = false;
    },
    setGamepad: (v: boolean) => {
      gamepad = v;
    },
  };
}
