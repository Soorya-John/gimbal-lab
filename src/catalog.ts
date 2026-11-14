export type Control = {
  id: string;
  type: "switch" | "pot" | "slider" | "button";
  x: number;
  y: number;
  positions?: 2 | 3;
};
export type Model = {
  id: string;
  name: string;
  variant: string;
  source: string;
  body: string;
  gimbals: [number, number, number];
  screen: [number, number, number, number];
  controls: Control[];
  limitations: string;
};
const c = (
  id: string,
  type: Control["type"],
  x: number,
  y: number,
  positions?: 2 | 3,
): Control => ({ id, type, x, y, positions });
export const models: Model[] = [
  {
    id: "pocket",
    name: "Pocket",
    variant: "M2 · Charcoal · standard gimbals",
    source: "https://radiomasterrc.com/products/pocket-radio-controller-m2",
    body: "M155 174 Q170 153 230 147 L470 147 Q530 153 545 174 L568 422 Q573 481 520 491 L449 477 Q350 465 251 477 L180 491 Q127 481 132 422 Z",
    gimbals: [236, 464, 267],
    screen: [298, 194, 104, 70],
    controls: [
      c("sa", "button", 170, 158, 2),
      c("sb", "switch", 218, 144, 3),
      c("sc", "switch", 482, 144, 3),
      c("sd", "button", 530, 158, 2),
    ],
    limitations:
      "Rear momentary controls, navigation and trims are static. Charcoal transparency is stylized. No verified USB preset.",
  },
  {
    id: "boxer",
    name: "Boxer",
    variant: "M2 · Black · standard Hall gimbals",
    source: "https://radiomasterrc.com/products/boxer-radio-controller-m2",
    body: "M119 189 Q128 136 202 133 L498 133 Q572 136 581 189 L577 444 Q575 497 524 506 L433 519 L267 519 L176 506 Q125 497 123 444 Z",
    gimbals: [226, 474, 275],
    screen: [251, 405, 198, 89],
    controls: [
      c("sa", "switch", 151, 171, 2),
      c("sb", "switch", 196, 150, 3),
      c("sc", "switch", 504, 150, 3),
      c("sd", "switch", 549, 171, 2),
      c("s1", "pot", 281, 151),
      c("s2", "pot", 419, 151),
      ...Array.from({ length: 6 }, (_, i) =>
        c("six" + i, "button", 270 + i * 32, 382),
      ),
    ],
    limitations:
      "Rear controls and navigation remain static. Six-position bank must be mapped explicitly; no verified USB preset.",
  },
  {
    id: "tx16s",
    name: "TX16S",
    variant: "Mark II · Black · V4 Hall gimbals",
    source: "https://radiomasterrc.com/products/tx16s-mark-ii-radio-controller",
    body: "M135 196 Q140 166 176 159 L267 140 L433 140 L524 159 Q560 166 565 196 L565 487 Q565 522 528 528 L172 528 Q135 522 135 487 Z",
    gimbals: [229, 471, 280],
    screen: [236, 399, 228, 112],
    controls: [
      c("sa", "switch", 164, 172, 3),
      c("sb", "switch", 205, 159, 3),
      c("sc", "switch", 495, 159, 3),
      c("sd", "switch", 536, 172, 3),
      c("se", "switch", 146, 145, 3),
      c("sf", "switch", 184, 137, 2),
      c("sg", "switch", 516, 137, 3),
      c("sh", "switch", 554, 145, 2),
      c("s1", "pot", 302, 149),
      c("s2", "pot", 398, 149),
      c("ls", "slider", 143, 283),
      c("rs", "slider", 557, 283),
    ],
    limitations:
      "Rear switches projected at shoulders. Six-position bank, navigation and trims are static. No verified USB preset.",
  },
];
export const sticks = ["lx", "ly", "rx", "ry"];
