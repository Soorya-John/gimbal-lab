import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  RadioTower,
  Gamepad2,
  Settings2,
  Play,
  ArrowUpRight,
  SlidersHorizontal,
  Activity,
  Download,
  Upload,
  ChevronDown,
  Usb,
  Check,
  X,
} from "lucide-react";
import { models, sticks } from "./catalog";
import { Radio } from "./Radio";
import { useInput } from "./input";
import {
  binding,
  read,
  process,
  parseProfile,
  detect,
  type Profile,
  type Frame,
  type Binding,
} from "./engine";
import "./style.css";
import { useDialogKeys } from "./useDialogKeys";
const initial: Profile = { version: 1, bindings: {} };
function App() {
  useDialogKeys();
  const input = useInput(),
    f = input.frame;
  const [modelId, setModel] = useState("boxer"),
    [mode, setMode] = useState(false),
    [search, setSearch] = useState(""),
    [labels, setLabels] = useState(false),
    [guides, setGuides] = useState(true),
    [trails, setTrails] = useState(false),
    [stickMode, setStickMode] = useState(2),
    [settings, setSettings] = useState(false),
    [profile, setProfile] = useState<Profile>(initial),
    [error, setError] = useState(""),
    [mapping, setMapping] = useState<string | null>(null),
    [draft, setDraft] = useState<Binding>(binding(0)),
    [baseline, setBaseline] = useState<Frame | null>(null),
    [all, setAll] = useState(false),
    [excluded, setExcluded] = useState<string[]>([]);
  const m = models.find((x) => x.id === modelId)!;
  const file = useRef<HTMLInputElement>(null);
  const key = `gimbal-lab-v1-${modelId}-${f.id}`;
  useEffect(() => {
    try {
      const s = localStorage.getItem(key);
      setProfile(s ? parseProfile(s) : initial);
      setExcluded([]);
    } catch {
      setError(
        "Stored profile could not be loaded. A clean profile is in use.",
      );
      setProfile(initial);
    }
  }, [key]);
  const save = (p: Profile) => {
    setProfile(p);
    try {
      localStorage.setItem(key, JSON.stringify(p));
    } catch {
      setError(
        "Storage unavailable. Changes work for this session; export to keep them.",
      );
    }
  };
  const demoBindings: Record<string, Binding> = Object.fromEntries(
    [...sticks, ...m.controls.map((c) => c.id)].map((id, i) => [
      id,
      {
        ...binding(i < 4 ? i : 4 + ((i - 4) % 4)),
        positions: m.controls.find((c) => c.id === id)?.positions,
        ...(m.controls.find((c) => c.id === id)?.type === "button"
          ? {
              source: "button" as const,
              index: id.startsWith("six")
                ? Number(id.slice(3))
                : id === "sa"
                  ? 8
                  : 9,
              positions: undefined,
            }
          : {}),
      },
    ]),
  );
  const active = input.demoOn ? demoBindings : profile.bindings;
  const values = Object.fromEntries(
    [...sticks, ...m.controls.map((c) => c.id)].map((id) => {
      const raw = read(f, active[id]);
      return [id, raw === undefined ? undefined : process(raw, active[id])];
    }),
  );
  const openMap = (id: string) => {
    setMapping(id);
    setDraft(active[id] ?? binding(0));
    setBaseline(null);
  };
  const candidates = baseline ? detect(baseline, f) : [];
  const names =
    stickMode === 1
      ? ["Yaw", "Pitch", "Roll", "Throttle"]
      : stickMode === 2
        ? ["Yaw", "Throttle", "Roll", "Pitch"]
        : stickMode === 3
          ? ["Roll", "Pitch", "Yaw", "Throttle"]
          : ["Roll", "Throttle", "Yaw", "Pitch"];
  const exportProfile = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(profile, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `gimbal-lab-${modelId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <header>
        <a className="brand" href="#">
          <span className="brand-icon">
            <Activity size={22} />
          </span>
          gimbal<span className="muted">lab</span>
          <small>CONTROLLER INSTRUMENTS</small>
        </a>
        <nav aria-label="Tester mode">
          <button
            className={!mode ? "selected" : ""}
            onClick={() => {
              setMode(false);
              input.setGamepad(false);
            }}
          >
            <RadioTower size={16} />
            Radio
          </button>
          <button
            className={mode ? "selected" : ""}
            onClick={() => {
              setMode(true);
              input.setGamepad(true);
            }}
          >
            <Gamepad2 size={17} />
            Gamepad
          </button>
        </nav>
        <div className="header-right">
          <span className={`status ${f.connected ? "online" : ""}`}>
            <i />
            {input.demoOn
              ? "Simulated input"
              : f.connected
                ? "Connected"
                : "Disconnected"}
          </span>
          <button aria-label="Settings" onClick={() => setSettings(true)}>
            <Settings2 size={18} />
          </button>
        </div>
      </header>
      <main>
        <section className="title-row">
          <div>
            <p className="eyebrow">
              THE PILOT’S WORKBENCH <span>/</span> 01
            </p>
            <h1>{mode ? "Every input. In view." : "Know your radio."}</h1>
            <p className="muted">
              A clear view of what your controller is really sending.
            </p>
          </div>
          <button
            className={input.demoOn ? "quiet" : "primary"}
            onClick={() => input.setDemo(!input.demoOn)}
          >
            {input.demoOn ? <X size={15} /> : <Play size={15} />}{" "}
            {input.demoOn ? "Exit demo" : "Try demo"}
            <span className="button-tag">NO HARDWARE NEEDED</span>
          </button>
        </section>
        {error && (
          <div role="alert" className="notice">
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}
        <div className="workbench">
          <aside>
            <div className="section-caption">
              {mode ? "INPUT SOURCE" : "RADIO LIBRARY"}{" "}
              <span>{mode ? "UNIVERSAL" : "03"}</span>
            </div>
            {!mode && (
              <>
                <input
                  aria-label="Search radios"
                  className="search"
                  placeholder="Find your radio…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className="catalog">
                  {models
                    .filter((x) =>
                      (x.name + " " + x.variant)
                        .toLowerCase()
                        .includes(search.toLowerCase()),
                    )
                    .map((x) => (
                      <button
                        className={`model ${m.id === x.id ? "chosen" : ""}`}
                        key={x.id}
                        onClick={() => setModel(x.id)}
                      >
                        <svg viewBox="80 80 540 470">
                          <path
                            d={x.body}
                            fill="#42494e"
                            stroke="#9ba1a5"
                            strokeWidth="5"
                          />
                          <circle
                            cx={x.gimbals[0]}
                            cy={x.gimbals[2]}
                            r="60"
                            fill="#161b1e"
                          />
                          <circle
                            cx={x.gimbals[1]}
                            cy={x.gimbals[2]}
                            r="60"
                            fill="#161b1e"
                          />
                          <rect
                            x={x.screen[0]}
                            y={x.screen[1]}
                            width={x.screen[2]}
                            height={x.screen[3]}
                            fill="#74817c"
                          />
                        </svg>
                        <span>
                          <small>RADIOMASTER</small>
                          <strong>{x.name}</strong>
                          <small>{x.id === "tx16s" ? "MARK II" : "M2"}</small>
                        </span>
                        {m.id === x.id && <Check size={15} />}
                      </button>
                    ))}
                </div>
                <p className="tiny muted">
                  Original illustrations
                  <br />
                  Model selection is manual.
                </p>
              </>
            )}
            <div className="connect-box">
              <Usb size={21} />
              <h3>
                {input.demoOn
                  ? "You’re in the simulator."
                  : f.connected
                    ? "Ready on the bench."
                    : "Plug in. Press a button."}
              </h3>
              <p>
                {input.demoOn
                  ? "Deterministic channels run through the same mapping pipeline."
                  : "Use USB joystick mode, then press a controller button to let the browser discover it."}
              </p>
              <label className="tiny" htmlFor="device">
                INPUT DEVICE
              </label>
              <select
                id="device"
                value={
                  input.demoOn
                    ? "demo"
                    : String(
                        input.devices.find((g) => g.id === f.id)?.index ?? -1,
                      )
                }
                onChange={(e) =>
                  e.target.value === "demo"
                    ? input.setDemo(true)
                    : input.select(Number(e.target.value))
                }
              >
                <option value="-1">Select USB device</option>
                {input.demoOn && (
                  <option value="demo">Simulated controller</option>
                )}
                {input.devices.map((g) => (
                  <option key={g.index} value={g.index}>
                    {g.id}
                  </option>
                ))}
              </select>
              {!("getGamepads" in navigator) && (
                <p role="alert">Gamepad API unavailable in this browser.</p>
              )}
            </div>
            <a
              className="reference"
              href={m.source}
              target="_blank"
              rel="noreferrer"
            >
              Official model reference <ArrowUpRight size={13} />
            </a>
          </aside>
          <section className="instrument">
            <div className="instrument-heading">
              <div>
                <p className="eyebrow">
                  {mode ? "UNIVERSAL CONTROLLER" : "RADIOMASTER"}
                </p>
                <h2>
                  {mode
                    ? f.mapping === "standard"
                      ? "Standard gamepad"
                      : "Generic / raw inputs"
                    : m.name}
                  <span>
                    {mode ? "GAMEPAD API" : m.id === "tx16s" ? "MK II" : "M2"}
                  </span>
                </h2>
              </div>
              <span className="tiny muted">
                {input.demoOn ? "DEMO PROFILE" : "USER MAPPING"}
                <br />
                {mode ? "Browser-reported layout" : m.variant}
              </span>
            </div>
            <div className="stage">
              <div className="stage-cross tl">+</div>
              <div className="stage-cross tr">+</div>
              {mode ? (
                <Gamepad frame={f} />
              ) : (
                <Radio
                  model={m}
                  values={values}
                  labels={labels}
                  guides={guides}
                  trails={trails}
                  onControl={openMap}
                />
              )}
              <div className="stage-foot">
                <span>
                  <i className="dot" />
                  {input.demoOn
                    ? "SIMULATION RUNNING"
                    : f.connected
                      ? "LIVE BROWSER INPUT"
                      : "AWAITING CONTROLLER"}
                </span>
                <span>
                  {mode ? "STANDARD / RAW" : "SELECT A CONTROL TO MAP"}
                </span>
              </div>
            </div>
            <div className="toolbar">
              <label>
                <input
                  type="checkbox"
                  checked={labels}
                  onChange={(e) => setLabels(e.target.checked)}
                />
                Control labels
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={guides}
                  onChange={(e) => setGuides(e.target.checked)}
                />
                Travel guides
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={trails}
                  onChange={(e) => setTrails(e.target.checked)}
                />
                Stick trails
              </label>
              <select
                aria-label="Stick channel labels"
                value={stickMode}
                onChange={(e) => setStickMode(Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    Mode {n} labels
                  </option>
                ))}
              </select>
            </div>
            {!mode && (
              <div className="meters">
                <div className="section-caption">
                  GIMBALS <span>PROCESSED · −1 TO +1</span>
                </div>
                <div className="stick-meters">
                  {sticks.map((id, i) => (
                    <Meter
                      key={id}
                      label={names[i]}
                      sub={id.toUpperCase()}
                      value={values[id]}
                      onClick={() => openMap(id)}
                    />
                  ))}
                </div>
                <div className="section-caption">
                  AUXILIARY CONTROLS{" "}
                  <span>
                    {input.demoOn ? "SIMULATED" : "MAP EXPOSED CHANNELS"}
                  </span>
                </div>
                <div className="aux-meters">
                  {m.controls
                    .filter((c) => all || active[c.id])
                    .map((c) => (
                      <Meter
                        key={c.id}
                        label={c.id.toUpperCase()}
                        sub={c.type}
                        value={values[c.id]}
                        onClick={() => openMap(c.id)}
                      />
                    ))}
                  {!input.demoOn && !Object.keys(profile.bindings).length && (
                    <p className="muted tiny">
                      No auxiliary mappings yet. Physical controls are not
                      automatically USB inputs.
                    </p>
                  )}
                </div>
                <button className="text-button" onClick={() => setAll(!all)}>
                  {all ? "Hide unused controls" : "Show all inputs"}
                  <ChevronDown size={13} />
                </button>
              </div>
            )}
          </section>
        </div>
        <section className="tools">
          <details>
            <summary>
              <SlidersHorizontal size={18} />
              <strong>Mapping & calibration</strong>
              <span>Your channels, your setup.</span>
              <ChevronDown size={16} />
            </summary>
            <div className="tool-content">
              <p>
                USB joystick channels are mixer outputs. A physical switch, trim
                or knob may be unmapped, inactive, or not exposed at all. Photos
                establish appearance, never USB mappings. No verified radio USB
                presets are bundled.
              </p>
              <div className="flex">
                {[...sticks, ...m.controls.map((c) => c.id)].map((id) => (
                  <button key={id} onClick={() => openMap(id)}>
                    {id.toUpperCase()} ·{" "}
                    {excluded.includes(id)
                      ? "Not exposed"
                      : active[id]
                        ? "Mapped"
                        : "Unmapped"}
                  </button>
                ))}
              </div>
              <p className="tiny muted">
                Shared sources can represent mixed channels; individual physical
                movement cannot be recovered from a mix. Calibration changes
                only this app’s interpretation. Mode labels never reorder raw
                channels.
              </p>
              <div className="flex">
                <button onClick={exportProfile}>
                  <Download size={15} />
                  Export JSON
                </button>
                <button onClick={() => file.current?.click()}>
                  <Upload size={15} />
                  Import JSON
                </button>
                <button
                  onClick={() => {
                    save(initial);
                    setExcluded([]);
                  }}
                >
                  Reset this profile
                </button>
              </div>
              <input
                ref={file}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={async (e) => {
                  try {
                    const selected = e.target.files?.[0];
                    if (selected) {
                      if (selected.size > 100000) throw Error();
                      save(parseProfile(await selected.text()));
                    }
                  } catch {
                    setError(
                      "Invalid profile. Import rejected; existing mappings retained.",
                    );
                  }
                  e.target.value = "";
                }}
              />
            </div>
          </details>
          <details>
            <summary>
              <Activity size={18} />
              <strong>Input diagnostics</strong>
              <span>Raw data & observed travel.</span>
              <ChevronDown size={16} />
            </summary>
            <Diagnostics frame={f} />
          </details>
          <details>
            <summary>
              <Usb size={18} />
              <strong>Connection & model notes</strong>
              <span>Know the limits.</span>
              <ChevronDown size={16} />
            </summary>
            <div className="tool-content">
              <p>
                {m.variant}: {m.limitations}
              </p>
              <p>
                Connect a data-capable USB cable, choose USB joystick on your
                radio, focus this page and press a button. Configure mixer
                channels on the radio to expose additional controls. Browser
                access requires HTTPS or localhost. Sampling pauses in
                background tabs; disconnect clears all readings.
              </p>
              <p>
                Jumper’s official catalog identifies T-Lite V2, T-Pro V2 / S and
                T20 V2. Their illustrations, plus Zorro and TX12, remain
                incomplete and are not offered as supported.
              </p>
              <a
                href="https://www.jumper-rc.com/transmitters/"
                target="_blank"
                rel="noreferrer"
              >
                Jumper official catalog ↗
              </a>
            </div>
          </details>
        </section>
        <footer>
          <span className="brand">
            gimbal<span className="muted">lab</span>
          </span>
          <span>
            Built for the feel of flight.{" "}
            <span className="muted">
              Independent tool · No manufacturer affiliation
            </span>
          </span>
          <a href="https://github.com/Soorya-John/gimbal-lab">
            Source & documentation ↗
          </a>
        </footer>
      </main>
      {settings && (
        <div className="overlay" onClick={() => setSettings(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              autoFocus
              onClick={() => setSettings(false)}
              aria-label="Close settings"
            >
              <X />
            </button>
            <p className="eyebrow">WORKSPACE</p>
            <h2>Make it yours.</h2>
            <label>
              <input
                type="checkbox"
                checked={labels}
                onChange={(e) => setLabels(e.target.checked)}
              />{" "}
              Show control labels
            </label>
            <label>
              <input
                type="checkbox"
                checked={guides}
                onChange={(e) => setGuides(e.target.checked)}
              />{" "}
              Show center and travel guides
            </label>
            <p>
              All profiles stay in this browser. Export a backup before clearing
              site storage. Reduced motion follows your operating system
              preference.
            </p>
            <button onClick={() => setSettings(false)}>Done</button>
          </section>
        </div>
      )}
      {mapping && (
        <div className="overlay">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Map physical control"
          >
            <button
              className="close"
              aria-label="Close mapping"
              onClick={() => setMapping(null)}
            >
              <X />
            </button>
            <p className="eyebrow">
              CONTROL MAPPING / {input.demoOn ? "SIMULATED" : "USER PROFILE"}
            </p>
            <h2>Map {mapping.toUpperCase()}.</h2>
            <p>
              Move only this control. If several channels move, choose manually
              and verify the preview. Mixed channels cannot identify individual
              controls.
            </p>
            <button autoFocus onClick={() => setBaseline(structuredClone(f))}>
              Listen for movement
            </button>
            {baseline && (
              <div className="candidates">
                {candidates.length ? (
                  candidates.map((c) => (
                    <button
                      key={c.source + c.index}
                      onClick={() => {
                        setDraft({
                          ...draft,
                          source: c.source,
                          index: c.index,
                        });
                        setBaseline(null);
                      }}
                    >
                      {c.source} {c.index} · Δ {c.delta.toFixed(2)}
                    </button>
                  ))
                ) : (
                  <p>Listening… Move beyond 0.22 to exceed jitter.</p>
                )}
              </div>
            )}
            <div className="form-grid">
              <label>
                Source
                <select
                  value={draft.source}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      source: e.target.value as Binding["source"],
                    })
                  }
                >
                  <option value="axis">Axis</option>
                  <option value="button">Button</option>
                </select>
              </label>
              <label>
                Index (zero based)
                <input
                  type="number"
                  min="0"
                  max="127"
                  value={draft.index}
                  onChange={(e) =>
                    setDraft({ ...draft, index: Number(e.target.value) })
                  }
                />
              </label>
              {(["min", "center", "max", "deadzone"] as const).map((k) => (
                <label key={k}>
                  {k}
                  <input
                    type="number"
                    step="0.01"
                    value={draft[k]}
                    onChange={(e) =>
                      setDraft({ ...draft, [k]: Number(e.target.value) })
                    }
                  />
                </label>
              ))}
              <label>
                Interpretation
                <select
                  value={draft.positions ?? 0}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      positions:
                        Number(e.target.value) === 0
                          ? undefined
                          : (Number(e.target.value) as 2 | 3),
                    })
                  }
                >
                  <option value="0">Continuous</option>
                  <option value="2">2 positions</option>
                  <option value="3">3 positions</option>
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.invert}
                  onChange={(e) =>
                    setDraft({ ...draft, invert: e.target.checked })
                  }
                />
                Invert
              </label>
            </div>
            <p className="preview-value">
              Raw {read(f, draft)?.toFixed(3) ?? "unavailable"} <span>→</span>{" "}
              Preview{" "}
              {read(f, draft) === undefined
                ? "unavailable"
                : process(read(f, draft)!, draft).toFixed(3)}
            </p>
            {Object.entries(profile.bindings).some(
              ([id, b]) =>
                id !== mapping &&
                b.source === draft.source &&
                b.index === draft.index,
            ) && (
              <p className="warning">
                This source is already shared by another control.
              </p>
            )}
            <div className="flex">
              <button
                className="primary"
                onClick={() => {
                  try {
                    const p = parseProfile(
                      JSON.stringify({
                        version: 1,
                        bindings: { ...profile.bindings, [mapping]: draft },
                      }),
                    );
                    save(p);
                    setMapping(null);
                  } catch {
                    setError(
                      "Invalid endpoints or deadzone. Minimum < center < maximum; deadzone must be 0–0.99.",
                    );
                  }
                }}
              >
                Confirm mapping
              </button>
              <button
                onClick={() => {
                  setExcluded([...excluded, mapping]);
                  const p = { ...profile.bindings };
                  delete p[mapping];
                  save({ version: 1, bindings: p });
                  setMapping(null);
                }}
              >
                Mark not exposed
              </button>
            </div>
            {input.demoOn && (
              <p className="tiny muted">
                Saved mappings apply to this demo device profile; deterministic
                demo bindings stay active until you exit demo.
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
function Meter({
  label,
  sub,
  value,
  onClick,
}: {
  label: string;
  sub: string;
  value?: number;
  onClick: () => void;
}) {
  return (
    <button className="meter" onClick={onClick}>
      <span>
        {label}
        <small>{sub}</small>
      </span>
      <b>
        {value === undefined
          ? "—"
          : `${value >= 0 ? "+" : ""}${value.toFixed(3)}`}
      </b>
      <div className="track">
        <i
          style={{
            left: `${value !== undefined && value < 0 ? 50 + value * 50 : 50}%`,
            width: `${Math.abs(value ?? 0) * 50}%`,
          }}
        />
      </div>
    </button>
  );
}
function Gamepad({ frame: f }: { frame: Frame }) {
  return (
    <div className="gamepad">
      <svg
        viewBox="0 0 600 380"
        aria-label="Generic gamepad; standard positions only when browser mapping is standard"
      >
        <defs>
          <linearGradient id="pad" x2=".7" y2="1">
            <stop stopColor="#52595f" />
            <stop offset="1" stopColor="#20262b" />
          </linearGradient>
        </defs>
        <path
          d="M130 90Q85 95 66 165L35 295Q35 350 84 323L169 265H431L516 323Q565 350 565 295L534 165Q515 95 470 90Z"
          fill="url(#pad)"
          stroke="#717b83"
          strokeWidth="2"
        />
        {[0, 1].map((i) => (
          <g key={i}>
            <circle
              cx={205 + i * 190}
              cy="230"
              r="46"
              fill="#11181c"
              stroke="#69737b"
            />
            <circle
              cx={205 + i * 190 + (f.axes[i * 2] ?? 0) * 22}
              cy={230 + (f.axes[i * 2 + 1] ?? 0) * 22}
              r="28"
              fill="#3d464e"
              stroke="#ff824b"
            />
          </g>
        ))}
        {f.mapping === "standard" && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <circle
                  cx={[485, 515, 455, 485][i]}
                  cy={[167, 137, 137, 107][i]}
                  r="14"
                  fill={f.buttons[i] > 0.5 ? "#ff824b" : "#171d22"}
                />
                <text
                  x={[485, 515, 455, 485][i]}
                  y={[171, 141, 141, 111][i]}
                  textAnchor="middle"
                  fill="#c1c7cb"
                  fontSize="10"
                >
                  {["A", "B", "X", "Y"][i]}
                </text>
              </g>
            ))}
            {[12, 13, 14, 15].map((i) => (
              <rect
                key={i}
                x={[123, 123, 100, 146][i - 12]}
                y={[110, 156, 133, 133][i - 12]}
                width="20"
                height="20"
                rx="3"
                fill={f.buttons[i] > 0.5 ? "#ff824b" : "#141b20"}
              />
            ))}
          </>
        )}
        <text
          x="300"
          y="151"
          textAnchor="middle"
          fill="#929ca3"
          fontSize="11"
          letterSpacing="3"
        >
          GIMBAL LAB
        </text>
      </svg>
      <p className="tiny muted">
        {f.mapping === "standard"
          ? "Standard browser mapping · trigger pressure shown below"
          : "Unknown layout · axes and buttons retain browser indices"}
      </p>
      <div className="pad-buttons">
        {f.buttons.map((v, i) => (
          <span key={i} className={v > 0.5 ? "pressed" : ""}>
            B{i} <b>{v.toFixed(2)}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
function Diagnostics({ frame: f }: { frame: Frame }) {
  const history = useRef<{
    mins: number[];
    maxs: number[];
    centers: number[][];
    points: number[][];
    events: string[];
    prev: number[];
    id: string;
  }>({
    mins: [],
    maxs: [],
    centers: [],
    points: [],
    events: [],
    prev: [],
    id: "",
  });
  const h = history.current;
  useEffect(() => {
    if (h.id !== f.id || !f.connected) {
      h.mins = [];
      h.maxs = [];
      h.centers = [];
      h.points = [];
      h.events = [];
      h.prev = [];
      h.id = f.id;
    }
    f.axes.forEach((v, i) => {
      h.mins[i] = Math.min(h.mins[i] ?? v, v);
      h.maxs[i] = Math.max(h.maxs[i] ?? v, v);
      h.centers[i] = [...(h.centers[i] ?? []), v].slice(-90);
    });
    if (f.axes.length >= 2) {
      h.points.push([f.axes[0], f.axes[1]]);
      if (h.points.length > 300) h.points.shift();
    }
    f.buttons.forEach((v, i) => {
      if (v > 0.5 !== h.prev[i] > 0.5) {
        h.events.unshift(`B${i} ${v > 0.5 ? "pressed" : "released"}`);
        h.events = h.events.slice(0, 12);
      }
    });
    h.prev = f.buttons;
  }, [f, h]);
  return (
    <div className="tool-content">
      <p className="device-id">{f.id}</p>
      <p>
        {f.axes.length} axes · {f.buttons.length} buttons · Mapping:{" "}
        {f.mapping || "unknown / raw"} ·{" "}
        {f.connected ? "Connected" : "Disconnected"}
      </p>
      <div className="diagnostic-grid">
        <svg viewBox="0 0 220 220" aria-label="Raw axis 0/1 range trace">
          <circle cx="110" cy="110" r="90" fill="none" stroke="#505860" />
          <circle cx="110" cy="110" r="3" fill="#ff824b" />
          <path d="M20 110h180M110 20v180" stroke="#353d44" />
          <polyline
            points={h.points
              .map((p) => `${110 + p[0] * 90},${110 + p[1] * 90}`)
              .join(" ")}
            fill="none"
            stroke="#ff824b"
            strokeWidth="1"
          />
        </svg>
        <div>
          {f.axes.map((v, i) => (
            <p className="raw-row" key={i}>
              AX{i} <b>{v.toFixed(4)}</b>
              <span>
                min {h.mins[i]?.toFixed(3)} / max {h.maxs[i]?.toFixed(3)} / span{" "}
                {(
                  Math.max(...(h.centers[i] ?? [0])) -
                  Math.min(...(h.centers[i] ?? [0]))
                ).toFixed(4)}
              </span>
            </p>
          ))}
        </div>
      </div>
      <p className="tiny muted">
        Raw range trace is not a calibrated circularity score. Span of the last
        90 observations estimates jitter only while the control is held at
        center. Browser observations do not measure hardware polling rate or
        true input latency. Orange center dot shows a 3% reference deadzone, not
        the device’s firmware deadzone.
      </p>
      <p>
        Button activity: {h.events.join(" · ") || "No transitions observed"}
      </p>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
