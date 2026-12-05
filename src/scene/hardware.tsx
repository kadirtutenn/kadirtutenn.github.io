/**
 * Hand-authored, layered SVG hardware for the opening scene (original art, no
 * trademarks). Every piece is lit from the upper left: lit faces get a light
 * vertical gradient + a cool/warm side ramp, faces turned away are darker, and
 * each object sits on a soft two-layer contact shadow. Glass reflections are
 * separate overlay SVGs so they render ABOVE the live screen content.
 */
import type { ReactNode } from "react";
export { READER } from "./choreo";

type Stops = [number, string, number?][];
const Lin = ({ id, x2 = 0, y2 = 1, stops }: { id: string; x2?: number; y2?: number; stops: Stops }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    {stops.map(([o, c, a = 1]) => (
      <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
    ))}
  </linearGradient>
);
const Rad = ({ id, cx = 0.5, cy = 0.5, r = 0.5, stops }: { id: string; cx?: number; cy?: number; r?: number; stops: Stops }) => (
  <radialGradient id={id} cx={cx} cy={cy} r={r}>
    {stops.map(([o, c, a = 1]) => (
      <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
    ))}
  </radialGradient>
);
/** Soft contact shadow: tight dark core + wide ambient falloff. */
const Shadow = ({ id, cx, cy, rx, ry, k = 1 }: { id: string; cx: number; cy: number; rx: number; ry: number; k?: number }) => (
  <g>
    <ellipse cx={cx + rx * 0.08} cy={cy + ry * 0.3} rx={rx * 1.25} ry={ry * 2.4} fill={`url(#${id})`} opacity={0.35 * k} />
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} opacity={0.75 * k} />
  </g>
);
const ShadowGrad = ({ id }: { id: string }) => <Rad id={id} stops={[[0, "#1c160c", 0.55], [0.55, "#1c160c", 0.22], [1, "#1c160c", 0]]} />;

const Svg = ({ vb, className, children, label }: { vb: string; className?: string; children: ReactNode; label?: string }) => (
  <svg viewBox={vb} className={className} aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label} focusable="false">
    {children}
  </svg>
);

/* ───────────── CRT monitor (17", early-2000s beige) ───────────── */

/** Glass rect inside the CRT viewBox (620×580) — the screen overlay is placed here. */
export const CRT_GLASS = { x: 83, y: 80, w: 448, h: 324, vbW: 620, vbH: 580 };
const CRT_GLASS_PATH =
  "M96 80Q307 72 518 80Q530 81 531 92Q538 242 531 392Q530 403 518 404Q307 412 96 404Q84 403 83 392Q76 242 83 92Q84 81 96 80Z";

export function CrtBody() {
  return (
    <Svg vb="0 0 620 580" className="hw hw--crt">
      <defs>
        <ShadowGrad id="crt-sh" />
        <Lin id="crt-front" stops={[[0, "#eee8da"], [0.42, "#e2dac8"], [1, "#cec5ae"]]} />
        <Lin id="crt-side-light" x2={1} y2={0} stops={[[0, "#fff", 0.22], [0.35, "#fff", 0], [0.75, "#000", 0], [1, "#3a2f1a", 0.12]]} />
        <Lin id="crt-top" stops={[[0, "#d9d1bf"], [1, "#efe9dc"]]} />
        <Lin id="crt-right" x2={1} y2={0.2} stops={[[0, "#b9af98"], [1, "#9b917b"]]} />
        <Lin id="crt-recess" stops={[[0, "#9d937d"], [0.12, "#c7beaa"], [0.82, "#ddd5c3"], [1, "#f3eee3"]]} />
        <Lin id="crt-recess-x" x2={1} y2={0} stops={[[0, "#2b2416", 0.16], [0.07, "#2b2416", 0], [0.93, "#fff", 0], [1, "#fff", 0.2]]} />
        <Rad id="crt-glass" cx={0.44} cy={0.4} r={0.72} stops={[[0, "#2f3634"], [0.55, "#1b2120"], [1, "#0c0f0e"]]} />
        <Lin id="crt-neck" stops={[[0, "#8f8670"], [0.3, "#b3a991"], [1, "#a69c84"]]} />
        <Lin id="crt-base-top" stops={[[0, "#d6cebb"], [1, "#ebe5d7"]]} />
        <Lin id="crt-base-edge" stops={[[0, "#bdb39c"], [1, "#a1977f"]]} />
        <Rad id="crt-btn" cx={0.38} cy={0.32} r={0.7} stops={[[0, "#f6f2e8"], [1, "#c9c0aa"]]} />
      </defs>
      <Shadow id="crt-sh" cx={318} cy={548} rx={238} ry={14} />
      {/* rear housing: top (with vent slots) and right flank */}
      <path d="M66 32L554 32L516 9Q310 1 104 9Z" fill="url(#crt-top)" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={186 + i * 11.6} y={13.5} width={4.6} height={12} rx={2.2} fill="#7d745f" opacity={0.42} />
      ))}
      <path d="M584 50L606 63Q614 258 600 420L584 442Z" fill="url(#crt-right)" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M590 ${120 + i * 26}l9 4`} stroke="#6f6652" strokeWidth={3} strokeLinecap="round" opacity={0.4} />
      ))}
      {/* front bezel */}
      <rect x={22} y={26} width={570} height={446} rx={26} fill="url(#crt-front)" />
      <rect x={22} y={26} width={570} height={446} rx={26} fill="url(#crt-side-light)" />
      <rect x={23.5} y={27.5} width={567} height={443} rx={24.5} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.5} />
      <rect x={22} y={26} width={570} height={446} rx={26} fill="none" stroke="#5c5240" strokeOpacity={0.3} />
      <path d="M48 466H566" stroke="#8c826b" strokeOpacity={0.35} strokeWidth={2} />
      {/* conical screen recess */}
      <rect x={60} y={58} width={494} height={366} rx={22} fill="url(#crt-recess)" />
      <rect x={60} y={58} width={494} height={366} rx={22} fill="url(#crt-recess-x)" />
      <rect x={60.5} y={58.5} width={493} height={365} rx={21.5} fill="none" stroke="#6b614d" strokeOpacity={0.35} />
      <rect x={77} y={73} width={460} height={338} rx={15} fill="#26231e" />
      <path d={CRT_GLASS_PATH} fill="url(#crt-glass)" />
      {/* lower bezel: parting groove, control keys, LED, power button */}
      <path d="M70 437H380" stroke="#fff" strokeOpacity={0.5} />
      <path d="M70 436H380" stroke="#7a705b" strokeOpacity={0.28} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={392 + i * 20} y={436} width={14} height={7} rx={3.5} fill="#8b816b" opacity={0.55} />
          <rect x={392.5 + i * 20} y={436} width={13} height={5.6} rx={2.8} fill="url(#crt-btn)" />
        </g>
      ))}
      <circle cx={497} cy={440} r={3.6} fill="#5f5644" opacity={0.6} />
      <circle cx={497} cy={440} r={2.6} className="led led--crt" />
      <circle cx={524} cy={440} r={11.5} fill="#a99f88" />
      <circle cx={524} cy={440} r={11.5} fill="none" stroke="#fff" strokeOpacity={0.6} strokeDasharray="18 60" strokeDashoffset={-38} />
      <circle cx={524} cy={439.4} r={8.6} fill="url(#crt-btn)" />
      {/* neck in the bezel's shadow, swivel base */}
      <path d="M248 472L372 472L388 508L232 508Z" fill="url(#crt-neck)" />
      <path d="M188 514Q310 494 432 514L446 533Q310 553 174 533Z" fill="url(#crt-base-top)" />
      <path d="M174 533Q310 553 446 533L446 541Q310 562 174 541Z" fill="url(#crt-base-edge)" />
      <path d="M200 513Q310 497 420 513" fill="none" stroke="#fff" strokeOpacity={0.5} />
    </Svg>
  );
}

/** Curved-glass reflections, drawn over the live screen content. */
export function CrtGlare() {
  return (
    <Svg vb="0 0 620 580" className="hw hw--glare">
      <defs>
        <clipPath id="crt-clip">
          <path d={CRT_GLASS_PATH} />
        </clipPath>
        <Rad id="crt-sheen" cx={0.3} cy={0.22} r={0.6} stops={[[0, "#fff", 0.13], [1, "#fff", 0]]} />
        <Lin id="crt-softbox" x2={1} y2={1} stops={[[0, "#fff", 0.1], [1, "#fff", 0.02]]} />
        <Rad id="crt-vig" cx={0.5} cy={0.5} r={0.62} stops={[[0.6, "#000", 0], [1, "#000", 0.5]]} />
        <filter id="crt-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <g clipPath="url(#crt-clip)">
        <rect x={76} y={72} width={462} height={340} fill="url(#crt-vig)" />
        <ellipse cx={250} cy={150} rx={250} ry={120} fill="url(#crt-sheen)" transform="rotate(-14 250 150)" />
        <path d="M118 98L226 92L214 158L110 166Z" fill="url(#crt-softbox)" filter="url(#crt-blur)" />
        <path d="M104 90Q307 80 510 90" fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={5} filter="url(#crt-blur)" />
        <path d="M100 398Q307 406 514 398" fill="none" stroke="#fff" strokeOpacity={0.05} strokeWidth={4} />
      </g>
    </Svg>
  );
}

/* ───────────── beige mini-tower ───────────── */

export function Tower() {
  return (
    <Svg vb="0 0 230 500" className="hw hw--tower">
      <defs>
        <ShadowGrad id="tw-sh" />
        <Lin id="tw-front" stops={[[0, "#ebe5d7"], [0.5, "#e0d8c5"], [1, "#cbc2ab"]]} />
        <Lin id="tw-light" x2={1} y2={0} stops={[[0, "#fff", 0.2], [0.4, "#fff", 0], [1, "#3a2f1a", 0.1]]} />
        <Lin id="tw-top" stops={[[0, "#dad2c0"], [1, "#f0eadd"]]} />
        <Lin id="tw-side" stops={[[0, "#b4aa93"], [1, "#988e78"]]} />
        <Lin id="tw-bay" stops={[[0, "#e9e3d5"], [1, "#d6cdb9"]]} />
        <Rad id="tw-btn" cx={0.38} cy={0.32} r={0.7} stops={[[0, "#f6f2e8"], [1, "#c6bda6"]]} />
      </defs>
      <Shadow id="tw-sh" cx={112} cy={488} rx={118} ry={10} />
      <path d="M8 22L188 22L216 6L38 6Z" fill="url(#tw-top)" />
      <path d="M188 22L216 6L216 466L188 488Z" fill="url(#tw-side)" />
      <path d="M200 60L200 440" stroke="#7d735e" strokeOpacity={0.3} />
      <rect x={8} y={22} width={180} height={466} rx={6} fill="url(#tw-front)" />
      <rect x={8} y={22} width={180} height={466} rx={6} fill="url(#tw-light)" />
      <rect x={9} y={23} width={178} height={464} rx={5} fill="none" stroke="#fff" strokeOpacity={0.5} />
      {/* 5.25" optical drive + blank cover */}
      {[44, 94].map((y, i) => (
        <g key={y}>
          <rect x={20} y={y} width={156} height={44} rx={2} fill="#9f957e" opacity={0.6} />
          <rect x={21} y={y + 1} width={154} height={42} rx={2} fill="url(#tw-bay)" />
          {i === 0 && (
            <>
              <path d={`M27 ${y + 17}H169`} stroke="#6b614d" strokeOpacity={0.4} />
              <path d={`M27 ${y + 18}H169`} stroke="#fff" strokeOpacity={0.6} />
              <rect x={146} y={y + 28} width={20} height={7} rx={3} fill="url(#tw-btn)" stroke="#8a806a" strokeOpacity={0.5} />
              <rect x={30} y={y + 30} width={9} height={3} rx={1.5} fill="#6f6a5c" />
            </>
          )}
        </g>
      ))}
      {/* 3.5" floppy */}
      <rect x={64} y={156} width={104} height={30} rx={2} fill="#9f957e" opacity={0.5} />
      <rect x={65} y={157} width={102} height={28} rx={2} fill="url(#tw-bay)" />
      <rect x={74} y={165} width={74} height={4} rx={2} fill="#3d372c" />
      <rect x={140} y={175} width={18} height={6} rx={3} fill="url(#tw-btn)" stroke="#8a806a" strokeOpacity={0.5} />
      <rect x={76} y={176} width={7} height={3} rx={1.5} fill="#6f6a5c" />
      {/* power button + LEDs */}
      <circle cx={98} cy={290} r={19} fill="#a39982" />
      <circle cx={98} cy={290} r={19} fill="none" stroke="#fff" strokeOpacity={0.55} strokeDasharray="30 90" strokeDashoffset={-62} />
      <circle cx={98} cy={289} r={15} fill="url(#tw-btn)" />
      <circle cx={82} cy={330} r={2.8} className="led led--pc" />
      <circle cx={114} cy={330} r={2.8} className="led led--hdd" />
      {/* intake grooves */}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <rect x={30} y={380 + i * 8} width={136} height={2.6} rx={1.3} fill="#6f6550" opacity={0.38} />
          <rect x={30} y={382.6 + i * 8} width={136} height={1} fill="#fff" opacity={0.45} />
        </g>
      ))}
      <rect x={18} y={486} width={24} height={6} rx={2} fill="#4a4336" />
      <rect x={154} y={486} width={24} height={6} rx={2} fill="#4a4336" />
    </Svg>
  );
}

/* ───────────── keyboards (generated keycaps in perspective) ───────────── */

type K = number | { g: number } | { w: number; half: true };
const gap = (g: number) => ({ g });
const ones = (n: number) => Array<number>(n).fill(1);

const XP_ROWS: K[][] = [
  [1, gap(1), ...ones(4), gap(0.5), ...ones(4), gap(0.5), ...ones(4), gap(0.25), ...ones(3), gap(4.25)],
  [...ones(13), 2, gap(0.25), ...ones(3), gap(0.25), ...ones(4)],
  [1.5, ...ones(12), 1.5, gap(0.25), ...ones(3), gap(0.25), ...ones(4)],
  [1.75, ...ones(11), 2.25, gap(3.5), ...ones(4)],
  [2.25, ...ones(10), 2.75, gap(1.25), 1, gap(1.25), ...ones(4)],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25, gap(0.25), ...ones(3), gap(0.25), 2, 1, 1],
];
const MAC_ROWS: K[][] = [
  [1.5, ...ones(12), 1.5],
  [...ones(13), 2],
  [1.5, ...ones(12), 1.5],
  [1.75, ...ones(11), 2.25],
  [2.25, ...ones(10), 2.75],
  [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, { w: 1, half: true }, 1],
];

interface KbStyle {
  id: string;
  rows: K[][];
  /** depth fractions (0 back .. 1 front) of each row */
  rowV: [number, number][];
  units: number;
  body: [string, string];
  edge: [string, string];
  keyTop: [string, string];
  skirt: string;
  thick: number;
  keyH: number;
  pad: [number, number];
  vb: [number, number];
  back: [number, number, number];
  front: [number, number, number];
  extras?: ReactNode;
}

function Keyboard({ s }: { s: KbStyle }) {
  const [bx0, bx1, by] = s.back;
  const [fx0, fx1, fy] = s.front;
  const P = (u: number, v: number): [number, number] => {
    const x0 = bx0 + (fx0 - bx0) * v;
    const x1 = bx1 + (fx1 - bx1) * v;
    return [x0 + (x1 - x0) * u, by + (fy - by) * v];
  };
  const pts = (a: [number, number][]) => a.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
  const keys: ReactNode[] = [];
  const [pu, pr] = s.pad;
  s.rows.forEach((row, r) => {
    let u = 0;
    const [v0, v1] = s.rowV[r];
    row.forEach((k, i) => {
      const w = typeof k === "number" ? k : "g" in k ? k.g : k.w;
      if (typeof k === "object" && "g" in k) return void (u += w);
      const U = (x: number) => pu + (x / s.units) * (1 - 2 * pu);
      const g = 0.07 / s.units;
      const halves: [number, number][] = typeof k === "object" ? [[v0, (v0 + v1) / 2], [(v0 + v1) / 2, v1]] : [[v0, v1]];
      halves.forEach(([a, b], h) => {
        const gv = 0.012;
        const bl = P(U(u) + g, b - gv), br = P(U(u + w) - g, b - gv);
        const tl = P(U(u) + g * 2.2, a + gv * 1.6), tr = P(U(u + w) - g * 2.2, a + gv * 1.6);
        const lift = s.keyH * (0.75 + 0.25 * b);
        const tbl = P(U(u) + g * 2.6, b - gv * 2.4), tbr = P(U(u + w) - g * 2.6, b - gv * 2.4);
        const up = (p: [number, number]): [number, number] => [p[0], p[1] - lift];
        keys.push(
          <g key={`${r}-${i}-${h}`}>
            <polygon points={pts([up(tbl), up(tbr), br, bl])} fill={s.skirt} />
            <polygon points={pts([up(tl), up(tr), up(tbr), up(tbl)])} fill={`url(#${s.id}-key)`} />
            <polyline points={pts([up(tbl), up(tl), up(tr)])} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={0.7} />
          </g>,
        );
      });
      u += w;
    });
  });
  const [W, H] = s.vb;
  return (
    <Svg vb={`0 0 ${W} ${H}`} className={`hw hw--kb hw--${s.id}`}>
      <defs>
        <ShadowGrad id={`${s.id}-sh`} />
        <Lin id={`${s.id}-body`} stops={[[0, s.body[0]], [1, s.body[1]]]} />
        <Lin id={`${s.id}-edge`} stops={[[0, s.edge[0]], [1, s.edge[1]]]} />
        <Lin id={`${s.id}-key`} stops={[[0, s.keyTop[0]], [1, s.keyTop[1]]]} />
        <Lin id={`${s.id}-light`} x2={1} y2={0} stops={[[0, "#fff", 0.16], [0.45, "#fff", 0], [1, "#000", 0.07]]} />
      </defs>
      <Shadow id={`${s.id}-sh`} cx={(fx0 + fx1) / 2 + 8} cy={fy + s.thick + 4} rx={(fx1 - fx0) / 2 + 6} ry={9} />
      <polygon points={pts([[fx0, fy], [fx1, fy], [fx1 - 3, fy + s.thick], [fx0 + 3, fy + s.thick]])} fill={`url(#${s.id}-edge)`} />
      <polygon points={pts([[bx0, by], [bx1, by], [fx1, fy], [fx0, fy]])} fill={`url(#${s.id}-body)`} />
      <polygon points={pts([[bx0, by], [bx1, by], [fx1, fy], [fx0, fy]])} fill={`url(#${s.id}-light)`} />
      <polyline points={pts([[fx0, fy], [fx1, fy]])} stroke="#fff" strokeOpacity={0.6} />
      {s.extras}
      {keys}
    </Svg>
  );
}

const XP_KB: KbStyle = {
  id: "kbxp",
  rows: XP_ROWS,
  rowV: [[0.1, 0.22], [0.27, 0.41], [0.41, 0.55], [0.55, 0.69], [0.69, 0.83], [0.83, 0.97]],
  units: 22.75,
  body: ["#d8d0bd", "#e6dfcf"],
  edge: ["#c8bea8", "#a99f88"],
  keyTop: ["#ece6d8", "#f6f2e9"],
  skirt: "#bfb59f",
  thick: 22,
  keyH: 7,
  pad: [0.025, 0],
  vb: [700, 200],
  back: [52, 648, 22],
  front: [6, 694, 162],
  extras: (
    <g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={566 + i * 18} cy={33} r={2.1} fill="#6f7a5d" opacity={0.55} />
      ))}
    </g>
  ),
};
const MAC_KB: KbStyle = {
  id: "kbmac",
  rows: MAC_ROWS,
  rowV: [[0.06, 0.15], [0.17, 0.33], [0.33, 0.49], [0.49, 0.65], [0.65, 0.81], [0.81, 0.97]],
  units: 15,
  body: ["#c9ccd1", "#e4e6e9"],
  edge: ["#b4b7bc", "#8e9197"],
  keyTop: ["#f4f5f6", "#ffffff"],
  skirt: "#c3c6cb",
  thick: 6,
  keyH: 2.6,
  pad: [0.02, 0],
  vb: [560, 150],
  back: [40, 520, 16],
  front: [4, 556, 132],
};

export const XpKeyboard = () => <Keyboard s={XP_KB} />;
export const MacKeyboard = () => <Keyboard s={MAC_KB} />;

/* ───────────── mice ───────────── */

export function XpMouse() {
  return (
    <Svg vb="0 0 140 170" className="hw hw--mouse">
      <defs>
        <ShadowGrad id="ms-sh" />
        <Rad id="ms-body" cx={0.36} cy={0.3} r={0.8} stops={[[0, "#f4efe4"], [0.6, "#e1d9c7"], [1, "#c2b8a1"]]} />
        <Lin id="ms-wheel" stops={[[0, "#5a554a"], [0.5, "#8a8476"], [1, "#4c473d"]]} />
      </defs>
      <path d="M70 31C72 18 64 8 44 4" fill="none" stroke="#a69c86" strokeWidth={3.4} strokeLinecap="round" />
      <Shadow id="ms-sh" cx={76} cy={154} rx={48} ry={9} />
      <path d="M70 30C104 30 116 70 114 108C112 142 96 158 70 158C44 158 28 142 26 108C24 70 36 30 70 30Z" fill="url(#ms-body)" />
      <path d="M70 31V84M29 88Q70 99 111 88" fill="none" stroke="#6d634f" strokeOpacity={0.35} strokeWidth={1.2} />
      <rect x={66} y={48} width={8} height={20} rx={4} fill="url(#ms-wheel)" />
      <ellipse cx={52} cy={58} rx={11} ry={18} fill="#fff" opacity={0.35} transform="rotate(-18 52 58)" />
    </Svg>
  );
}

export function MacMouse() {
  return (
    <Svg vb="0 0 140 170" className="hw hw--mouse">
      <defs>
        <ShadowGrad id="mm-sh" />
        <Rad id="mm-top" cx={0.38} cy={0.3} r={0.75} stops={[[0, "#ffffff"], [0.7, "#eef0f2"], [1, "#d3d6da"]]} />
        <Lin id="mm-base" stops={[[0, "#c4c7cc"], [1, "#9a9da3"]]} />
      </defs>
      <Shadow id="mm-sh" cx={74} cy={146} rx={46} ry={8} />
      <path d="M70 34C100 34 110 66 109 100C108 132 96 148 70 148C44 148 32 132 31 100C30 66 40 34 70 34Z" fill="url(#mm-base)" />
      <path d="M70 32C99 32 108 64 107 97C106 126 95 141 70 141C45 141 34 126 33 97C32 64 41 32 70 32Z" fill="url(#mm-top)" />
      <ellipse cx={55} cy={62} rx={10} ry={20} fill="#fff" opacity={0.6} transform="rotate(-14 55 62)" />
    </Svg>
  );
}

/* ───────────── aluminium all-in-one ───────────── */

export const AIO_GLASS = { x: 44, y: 40, w: 552, h: 322, vbW: 640, vbH: 580 };

export function AioBody() {
  return (
    <Svg vb="0 0 640 580" className="hw hw--aio">
      <defs>
        <ShadowGrad id="aio-sh" />
        <Lin id="aio-chin" stops={[[0, "#e9ebee"], [0.5, "#d8dbdf"], [1, "#c3c6cb"]]} />
        <Lin id="aio-chin-x" x2={1} y2={0} stops={[[0, "#fff", 0.35], [0.4, "#fff", 0], [1, "#000", 0.08]]} />
        <Lin id="aio-rim" x2={1} y2={1} stops={[[0, "#f7f8f9"], [1, "#a5a8ae"]]} />
        <Lin id="aio-stand" stops={[[0, "#8d9096"], [0.25, "#b9bcc1"], [1, "#d7dadd"]]} />
        <Lin id="aio-foot" stops={[[0, "#d0d3d7"], [1, "#eceef0"]]} />
        <Lin id="aio-foot-edge" stops={[[0, "#b0b3b8"], [1, "#8b8e94"]]} />
        <Rad id="aio-glass" cx={0.5} cy={0.42} r={0.75} stops={[[0, "#15171a"], [1, "#07080a"]]} />
      </defs>
      <Shadow id="aio-sh" cx={330} cy={548} rx={150} ry={11} />
      {/* stand: slanted plate behind the chin, then a flat foot */}
      <path d="M262 440L378 440L392 524L248 524Z" fill="url(#aio-stand)" />
      <path d="M262 440L268 524M378 440L386 524" stroke="#fff" strokeOpacity={0.35} />
      <path d="M232 522Q320 516 408 522L414 538Q320 545 226 538Z" fill="url(#aio-foot)" />
      <path d="M226 538Q320 545 414 538L414 542Q320 550 226 542Z" fill="url(#aio-foot-edge)" />
      {/* thin right-side flank for depth */}
      <path d="M622 22L628 28L628 444L622 448Z" fill="#9ea1a7" />
      {/* panel: aluminium rim, black glass border, chin */}
      <rect x={18} y={16} width={604} height={432} rx={14} fill="url(#aio-rim)" />
      <rect x={20} y={18} width={600} height={428} rx={12.5} fill="url(#aio-chin)" />
      <rect x={20} y={18} width={600} height={428} rx={12.5} fill="url(#aio-chin-x)" />
      <path d="M20 372H620V30Q620 18 608 18H32Q20 18 20 30Z" fill="#0c0d0f" />
      <path d="M20 372H620" stroke="#000" strokeOpacity={0.3} />
      <path d="M21 373H619" stroke="#fff" strokeOpacity={0.6} />
      <rect x={AIO_GLASS.x} y={AIO_GLASS.y} width={AIO_GLASS.w} height={AIO_GLASS.h} fill="url(#aio-glass)" />
      <circle cx={320} cy={29} r={2.2} fill="#1d2026" />
      <circle cx={320} cy={29} r={0.9} fill="#2f3a4a" />
    </Svg>
  );
}

export function AioGlare() {
  return (
    <Svg vb="0 0 640 580" className="hw hw--glare">
      <defs>
        <Lin id="aio-refl" x2={1} y2={0.6} stops={[[0, "#fff", 0.07], [0.42, "#fff", 0.03], [0.43, "#fff", 0], [1, "#fff", 0]]} />
        <clipPath id="aio-clip">
          <path d="M20 372H620V30Q620 18 608 18H32Q20 18 20 30Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#aio-clip)">
        <rect x={20} y={18} width={600} height={354} fill="url(#aio-refl)" />
        <path d="M32 19H608" stroke="#fff" strokeOpacity={0.16} />
      </g>
    </Svg>
  );
}

/* ───────────── swipe card reader (two layers: card slides between) ───────────── */


interface ReaderTone {
  id: string;
  top: [string, string];
  wall: [string, string];
  face: [string, string];
  edge: string;
}
export const READER_XP: ReaderTone = { id: "rdxp", top: ["#d8d0bf", "#c9c0ad"], wall: ["#4a443a", "#26231d"], face: ["#c9c0ac", "#ada38c"], edge: "#f4efe3" };
export const READER_MAC: ReaderTone = { id: "rdmac", top: ["#8a8e95", "#6d7178"], wall: ["#2b2d31", "#141518"], face: ["#5f6369", "#45484d"], edge: "#b9bcc2" };

export function ReaderBack({ t }: { t: ReaderTone }) {
  return (
    <Svg vb="0 0 300 160" className="hw hw--reader">
      <defs>
        <ShadowGrad id={`${t.id}-sh`} />
        <Lin id={`${t.id}-top`} stops={[[0, t.top[0]], [1, t.top[1]]]} />
        <Lin id={`${t.id}-wall`} stops={[[0, t.wall[0]], [1, t.wall[1]]]} />
      </defs>
      <Shadow id={`${t.id}-sh`} cx={158} cy={130} rx={150} ry={9} />
      <path d="M14 34Q14 24 24 24H276Q286 24 286 34V66H14Z" fill={`url(#${t.id}-top)`} />
      <path d="M22 25H278" stroke={t.edge} strokeOpacity={0.7} />
      <path d="M16 40H284V66H16Z" fill={`url(#${t.id}-wall)`} />
      <path d="M16 40H284" stroke={t.edge} strokeOpacity={0.4} />
    </Svg>
  );
}

export function ReaderFront({ t }: { t: ReaderTone }) {
  return (
    <Svg vb="0 0 300 160" className="hw hw--reader">
      <defs>
        <Lin id={`${t.id}-face`} stops={[[0, t.face[0]], [1, t.face[1]]]} />
        <Lin id={`${t.id}-lip`} stops={[[0, t.top[0]], [1, t.top[1]]]} />
        <Lin id={`${t.id}-lx`} x2={1} y2={0} stops={[[0, "#fff", 0.16], [0.4, "#fff", 0], [1, "#000", 0.1]]} />
      </defs>
      <path d="M12 64H288L292 76H8Z" fill={`url(#${t.id}-lip)`} />
      <path d="M14 64.5H286" stroke={t.edge} strokeOpacity={0.9} />
      <path d="M8 76H292V120Q292 128 284 128H16Q8 128 8 120Z" fill={`url(#${t.id}-face)`} />
      <path d="M8 76H292V120Q292 128 284 128H16Q8 128 8 120Z" fill={`url(#${t.id}-lx)`} />
      <path d="M9 76.5H291" stroke={t.edge} strokeOpacity={0.5} />
      <path d="M20 112H236" stroke="#000" strokeOpacity={0.16} />
      <path d="M20 113H236" stroke="#fff" strokeOpacity={0.14} />
      <circle cx={262} cy={99} r={6.5} fill="#000" opacity={0.35} />
      <circle cx={262} cy={98.5} r={4.6} className="led led--reader" />
      <circle cx={260.6} cy={97} r={1.4} fill="#fff" opacity={0.55} />
    </Svg>
  );
}
