import { useEffect, useRef } from "react";
import type { Model } from "./catalog";
export function Radio({
  model: m,
  values: v,
  labels,
  guides,
  trails,
  onControl,
}: {
  model: Model;
  values: Record<string, number | undefined>;
  labels: boolean;
  guides: boolean;
  trails: boolean;
  onControl: (id: string) => void;
}) {
  const pocket = m.id === "pocket",
    tx = m.id === "tx16s";
  const [lx, rx, gy] = m.gimbals;
  const trailPoints = useRef<number[][][]>([[], []]);
  useEffect(() => {
    for (let i = 0; i < 2; i++) {
      const x = v[i ? "rx" : "lx"],
        y = v[i ? "ry" : "ly"];
      if (!trails || x === undefined || y === undefined) {
        trailPoints.current[i] = [];
        continue;
      }
      trailPoints.current[i].push([x, y]);
      if (trailPoints.current[i].length > 55) trailPoints.current[i].shift();
    }
  }, [v, trails]);
  const hit = (id: string) => ({
    role: "button",
    tabIndex: 0,
    "aria-label": `Map ${id.toUpperCase()}`,
    onClick: () => onControl(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onControl(id);
      }
    },
  });
  return (
    <svg
      className="radio-art"
      viewBox="70 35 560 520"
      aria-label={`Original RadioMaster ${m.name} illustration`}
    >
      <defs>
        <linearGradient id="shell" x2=".8" y2="1">
          <stop stopColor="#4c5054" />
          <stop offset=".45" stopColor="#2c3034" />
          <stop offset="1" stopColor="#191c20" />
        </linearGradient>
        <linearGradient id="metal" x2=".3" y2="1">
          <stop stopColor="#e2e5e5" />
          <stop offset=".45" stopColor="#6a7379" />
          <stop offset="1" stopColor="#343b40" />
        </linearGradient>
        <radialGradient id="well">
          <stop stopColor="#0c0e10" />
          <stop offset=".74" stopColor="#171a1e" />
          <stop offset=".9" stopColor="#3c4146" />
          <stop offset="1" stopColor="#111416" />
        </radialGradient>
        <pattern id="grip" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".7" fill="#697077" opacity=".3" />
        </pattern>
        <filter id="shadow">
          <feDropShadow dx="0" dy="15" stdDeviation="12" floodOpacity=".5" />
        </filter>
      </defs>
      <g filter="url(#shadow)">
        {pocket ? (
          <path
            d="M337 150 L337 78 Q260 70 191 76 L191 55 Q350 45 509 55 L509 76 Q430 70 363 78 L363 150Z"
            fill="url(#shell)"
            stroke="#5b6061"
          />
        ) : tx ? (
          <path
            d="M345 146 L345 42 Q350 30 355 42 L355 146 M249 143 L249 130 Q350 115 451 130 L451 143"
            stroke="#454b50"
            strokeWidth="15"
            fill="none"
          />
        ) : (
          <path
            d="M350 135 L350 61 M282 48 L418 48"
            stroke="#474d51"
            strokeWidth="17"
            strokeLinecap="round"
          />
        )}
        <path d={m.body} fill="url(#shell)" stroke="#62676a" strokeWidth="2" />
        <path d={m.body} fill="url(#grip)" opacity=".45" />
        {[lx, rx].map((x, i) => (
          <g key={x}>
            <circle
              cx={x}
              cy={gy}
              r={pocket ? 61 : 78}
              fill="url(#well)"
              stroke="#50565a"
              strokeWidth="2"
            />
            <circle
              cx={x}
              cy={gy}
              r={pocket ? 54 : 69}
              fill="none"
              stroke="#15181b"
              strokeWidth="3"
            />
            {guides && (
              <path
                d={`M${x - 50} ${gy}h100 M${x} ${gy - 50}v100`}
                stroke="#8b9398"
                opacity=".3"
                strokeDasharray="3 5"
              />
            )}
            {[-1, 1].map((a) => (
              <g key={a}>
                <circle cx={x + a * 43} cy={gy - 42} r="3" fill="#111" />
                <circle cx={x + a * 43} cy={gy + 42} r="3" fill="#111" />
              </g>
            ))}
            <rect
              x={x - 39}
              y={gy - 27}
              width="78"
              height="54"
              rx="7"
              fill="#141719"
              stroke="#697077"
            />
            <path
              d={`M${x - 30} ${gy - 18}h60 M${x - 30} ${gy + 18}h60`}
              stroke="#3c4248"
            />
            <g
              {...hit(i ? "rx" : "lx")}
              transform={`translate(${x + (v[i ? "rx" : "lx"] ?? 0) * 34} ${gy + (v[i ? "ry" : "ly"] ?? 0) * 34})`}
            >
              <title>
                {i ? "Right" : "Left"} stick · select to map X; use mapping
                panel for Y
              </title>
              <circle
                r="15"
                fill="#050708"
                opacity=".6"
                transform="translate(2 6)"
              />
              <circle
                r="11"
                fill="url(#metal)"
                stroke={
                  v[i ? "rx" : "lx"] !== undefined ? "#ff824b" : "#899196"
                }
                strokeWidth="2"
              />
              <circle
                r="6"
                fill="#687179"
                stroke="#bbc0c3"
                strokeDasharray="2 2"
              />
            </g>
            {labels && (
              <text x={x} y={gy + 96} textAnchor="middle" className="svg-label">
                {i ? "RIGHT GIMBAL" : "LEFT GIMBAL"}
              </text>
            )}
          </g>
        ))}
        {!pocket && (
          <>
            <rect
              x="319"
              y={tx ? 231 : 206}
              width="62"
              height="29"
              rx="7"
              fill="url(#grip)"
              stroke="#4d555b"
            />
            <text
              x="350"
              y={tx ? 251 : 226}
              textAnchor="middle"
              fill="#899297"
              fontSize="11"
              fontWeight="700"
            >
              {m.name.toUpperCase()}
            </text>
            {[315, 377].map((x) => (
              <rect
                key={x}
                x={x}
                y={tx ? 315 : 303}
                width="8"
                height="29"
                rx="3"
                fill="#121619"
                stroke="#545d63"
              />
            ))}
          </>
        )}
        <text
          x="350"
          y={pocket ? 178 : tx ? 182 : 192}
          textAnchor="middle"
          fill="#949a9e"
          fontSize="13"
          fontWeight="800"
          letterSpacing="2"
        >
          RADIOMASTER
        </text>
        <rect
          x={m.screen[0] - 7}
          y={m.screen[1] - 7}
          width={m.screen[2] + 14}
          height={m.screen[3] + 14}
          rx="5"
          fill="#0d1012"
          stroke="#545a60"
        />
        <rect
          x={m.screen[0]}
          y={m.screen[1]}
          width={m.screen[2]}
          height={m.screen[3]}
          rx="2"
          fill={tx ? "#495859" : "#6c8585"}
        />
        <text
          x="350"
          y={m.screen[1] + 23}
          textAnchor="middle"
          fill="#203839"
          fontSize={pocket ? 12 : 18}
          fontWeight="700"
        >
          {m.name.toUpperCase()}
        </text>
        <path
          d={`M${m.screen[0] + 12} ${m.screen[1] + 38}h${m.screen[2] - 24}`}
          stroke="#425e5e"
        />
        <text
          x="350"
          y={m.screen[1] + 55}
          textAnchor="middle"
          fill="#314c4c"
          fontSize="9"
        >
          USB JOYSTICK
        </text>
        <rect
          x="327"
          y={pocket ? 322 : tx ? 277 : 244}
          width="46"
          height="21"
          rx="11"
          fill="#171b1e"
          stroke="#7a858b"
        />
        <text
          x="350"
          y={pocket ? 337 : tx ? 292 : 259}
          textAnchor="middle"
          fill="#a0a9ac"
          fontSize="16"
        >
          ⏻
        </text>
        {[lx, rx].map((x) => (
          <g key={x}>
            <rect
              x={x - 17}
              y={gy + 74}
              width="34"
              height="8"
              rx="3"
              fill="#111517"
              stroke="#5a6166"
            />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M${x - 10 + i * 6} ${gy + 75}v6`}
                stroke="#737b80"
              />
            ))}
          </g>
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <rect
            key={i}
            x={pocket ? 219 : tx ? 165 : 183}
            y={(pocket ? 349 : tx ? 423 : 408) + i * 21}
            width="32"
            height="12"
            rx="5"
            fill="#202529"
            stroke="#535b60"
          />
        ))}
        <rect
          x={pocket ? 457 : tx ? 499 : 510}
          y={pocket ? 355 : tx ? 429 : 409}
          width="22"
          height="61"
          rx="5"
          fill="#13171a"
          stroke="#535b60"
        />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M${pocket ? 459 : tx ? 501 : 512} ${(pocket ? 359 : tx ? 433 : 413) + i * 4}h18`}
            stroke="#4a5156"
          />
        ))}
        {pocket && (
          <>
            <circle
              cx="350"
              cy="403"
              r="34"
              fill="url(#grip)"
              stroke="#555d63"
            />
            <circle cx="295" cy="335" r="16" fill="#272c30" stroke="#6b7378" />
            <circle cx="405" cy="335" r="16" fill="#272c30" stroke="#6b7378" />
          </>
        )}
        {trails &&
          [lx, rx].map((x, i) => (
            <polyline
              key={"trail" + i}
              points={trailPoints.current[i]
                .map((p) => `${x + p[0] * 34},${gy + p[1] * 34}`)
                .join(" ")}
              fill="none"
              stroke="#ff824b"
              opacity=".45"
              strokeWidth="1.5"
            />
          ))}
        {m.controls.map((c) => (
          <g key={c.id} {...hit(c.id)}>
            <title>
              {c.id.toUpperCase()} ·{" "}
              {v[c.id] === undefined ? "Unmapped" : v[c.id]?.toFixed(3)}
            </title>
            {c.type === "switch" ? (
              <>
                <ellipse
                  cx={c.x}
                  cy={c.y}
                  rx="12"
                  ry="10"
                  fill="#101416"
                  stroke="#757d82"
                />
                <path
                  d={`M${c.x} ${c.y}l${(v[c.id] ?? 0) * 9} -23`}
                  stroke="url(#metal)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </>
            ) : c.type === "pot" ? (
              <>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="14"
                  fill="url(#well)"
                  stroke="#656e73"
                />
                <path
                  d={`M${c.x} ${c.y}l${Math.sin((v[c.id] ?? 0) * 2.2) * 10} ${-Math.cos((v[c.id] ?? 0) * 2.2) * 10}`}
                  stroke="#ff824b"
                  strokeWidth="2"
                />
              </>
            ) : c.type === "slider" ? (
              <>
                <rect
                  x={c.x - 4}
                  y={c.y - 30}
                  width="8"
                  height="60"
                  rx="4"
                  fill="#080b0c"
                />
                <rect
                  x={c.x - 8}
                  y={c.y + (v[c.id] ?? 0) * 23 - 6}
                  width="16"
                  height="12"
                  rx="2"
                  fill="#899297"
                />
              </>
            ) : (
              <rect
                x={c.x - 10}
                y={c.y - 5}
                width="20"
                height="10"
                rx="4"
                fill={(v[c.id] ?? 0) > 0.5 ? "#ff824b" : "#888e92"}
              />
            )}{" "}
            {labels && (
              <text
                x={c.x}
                y={c.y + (c.type === "switch" ? 22 : 28)}
                textAnchor="middle"
                className="svg-label"
              >
                {c.id.toUpperCase()}
              </text>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
