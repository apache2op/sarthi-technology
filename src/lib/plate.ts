const W = 1080;
const H = 760;
const CX = 540;
const CY = 470;
const S = 38;

type Pt = { x: number; y: number };

const project = (x: number, y: number, z = 0): Pt => ({
  x: CX + (x - y) * 0.866 * S,
  y: CY + (x + y) * 0.5 * S - z * S,
});

const f = (n: number) => n.toFixed(2);
const p = (x: number, y: number, z = 0) => project(x, y, z);
const point = (pt: Pt) => `${f(pt.x)},${f(pt.y)}`;
const poly = (points: Pt[]) => points.map(point).join(" ");

type BoxOpts = {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  part: string;
  from: number;
  detail?: "screen" | "stack" | "bands" | "steps" | "none";
};

function box({ x, y, z = 0, w, d, h, part, from, detail = "none" }: BoxOpts) {
  const a = p(x, y, z);
  const b = p(x + w, y, z);
  const c = p(x + w, y + d, z);
  const dd = p(x, y + d, z);
  const at = p(x, y, z + h);
  const bt = p(x + w, y, z + h);
  const ct = p(x + w, y + d, z + h);
  const dt = p(x, y + d, z + h);

  let extra = "";
  if (detail === "screen") {
    const s1 = p(x + 0.25, y + 0.2, z + h);
    const s2 = p(x + w - 0.25, y + 0.2, z + h);
    const s3 = p(x + w - 0.25, y + d - 0.25, z + h);
    const s4 = p(x + 0.25, y + d - 0.25, z + h);
    extra += `<polygon points="${poly([s1, s2, s3, s4])}" fill="none" stroke="rgba(245,224,197,.3)" stroke-width=".8"/>`;
  }
  if (detail === "stack") {
    for (let i = 1; i < 3; i += 1) {
      const zz = z + h + i * 0.12;
      const s1 = p(x + 0.2, y + 0.2, zz);
      const s2 = p(x + w - 0.2, y + 0.2, zz);
      const s3 = p(x + w - 0.2, y + d - 0.2, zz);
      const s4 = p(x + 0.2, y + d - 0.2, zz);
      extra += `<polygon points="${poly([s1, s2, s3, s4])}" fill="none" stroke="rgba(245,224,197,.16)" stroke-width=".7"/>`;
    }
  }
  if (detail === "bands") {
    for (let i = 1; i < 5; i += 1) {
      const zz = z + (h / 5) * i;
      const s1 = p(x + w, y + 0.05, zz);
      const s2 = p(x + w, y + d - 0.05, zz);
      extra += `<line x1="${f(s1.x)}" y1="${f(s1.y)}" x2="${f(s2.x)}" y2="${f(s2.y)}" stroke="rgba(245,224,197,.28)" stroke-width=".7"/>`;
    }
  }
  if (detail === "steps") {
    for (let i = 0; i < 3; i += 1) {
      const sy = y + 0.35 + i * 0.65;
      const s = p(x + 0.25, sy, z + h);
      const e = p(x + w - 0.25, sy, z + h);
      extra += `<line x1="${f(s.x)}" y1="${f(s.y)}" x2="${f(e.x)}" y2="${f(e.y)}" stroke="rgba(245,224,197,.32)" stroke-width=".8"/>`;
    }
  }

  return `<g data-part="${part}" data-from="${from}" class="${from <= 1 ? "is-on" : ""}">
    <polygon class="plate__face-left" points="${poly([dd, c, ct, dt])}"/>
    <polygon class="plate__face-right" points="${poly([b, c, ct, bt])}"/>
    <polygon class="plate__face-top" points="${poly([at, bt, ct, dt])}"/>
    ${extra}
  </g>`;
}

function cylinder({
  x,
  y,
  z = 0,
  r,
  h,
  part,
  from,
}: {
  x: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  part: string;
  from: number;
}) {
  const top = p(x, y, z + h);
  const bottom = p(x, y, z);
  const rx = r * S * 0.866;
  const ry = r * S * 0.5;
  const body = `M ${f(top.x - rx)} ${f(top.y)} L ${f(bottom.x - rx)} ${f(bottom.y)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(bottom.x + rx)} ${f(bottom.y)} L ${f(top.x + rx)} ${f(top.y)} Z`;
  return `<g data-part="${part}" data-from="${from}" class="${from <= 1 ? "is-on" : ""}">
    <path class="plate__cylinder-body" d="${body}"/>
    <ellipse class="plate__cylinder-top" cx="${f(top.x)}" cy="${f(top.y)}" rx="${f(rx)}" ry="${f(ry)}"/>
    <ellipse cx="${f(top.x)}" cy="${f(top.y)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.55)}" fill="none" stroke="rgba(245,224,197,.18)" stroke-width=".7"/>
  </g>`;
}

type LabelOpts = {
  part: string;
  from: number;
  num: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  anchor?: "start" | "end" | "middle";
};

function tag({ part, from, num, x, y, lx, ly, anchor = "start" }: LabelOpts) {
  return `<g data-part="${part}" data-from="${from}" class="${from <= 1 ? "is-on" : ""}">
    <line class="plate__leader" x1="${x}" y1="${y}" x2="${lx}" y2="${ly}"/>
    <circle cx="${x}" cy="${y}" r="2.2" fill="rgba(245,224,197,.5)"/>
    <text class="plate__label" x="${x + (anchor === "end" ? -8 : 8)}" y="${y - 7}" text-anchor="${anchor}">${num}</text>
  </g>`;
}

function route(from: number, d: string, label?: { x: number; y: number; text: string }) {
  const labelMarkup = label
    ? `<text class="plate__route-label" x="${label.x}" y="${label.y}">${label.text}</text>`
    : "";
  return `<g data-route="${from}" data-from="${from}" class="${from <= 1 ? "is-on" : ""}">
    <path class="plate__route" d="${d}"/>
    ${labelMarkup}
  </g>`;
}

function signal(x: number, y: number, from: number) {
  return `<circle class="plate__signal${from <= 1 ? " is-on" : ""}" data-route="${from}" data-from="${from}" cx="${x}" cy="${y}" r="3"/>`;
}

const dataPlane = [
  p(-6, -4.5, 0),
  p(6, -4.5, 0),
  p(6, 4.5, 0),
  p(-6, 4.5, 0),
];
const appPlane = [
  p(-4.2, -3.2, 2),
  p(4.2, -3.2, 2),
  p(4.2, 3.2, 2),
  p(-4.2, 3.2, 2),
];
const edgePlane = [
  p(-5.8, -3.4, 4),
  p(2.4, -3.4, 4),
  p(2.4, 1.0, 4),
  p(-5.8, 1.0, 4),
];

const grid: string[] = [];
for (let x = -6; x <= 6; x += 1.5) {
  const a = p(x, -4.5, 0);
  const b = p(x, 4.5, 0);
  grid.push(`<line class="plate__grid" x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}"/>`);
}
for (let y = -4.5; y <= 4.5; y += 1.5) {
  const a = p(-6, y, 0);
  const b = p(6, y, 0);
  grid.push(`<line class="plate__grid" x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}"/>`);
}

const zLines: string[] = [];
for (const [x, y] of [
  [-6, -4.5],
  [6, -4.5],
  [6, 4.5],
] as const) {
  const a = p(x, y, 0);
  const b = p(x, y, 4.2);
  zLines.push(`<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="rgba(245,224,197,.14)" stroke-width=".7" stroke-dasharray="3 6"/>`);
}

const db = p(1.6, 1.4, 0);
const dbTop = p(1.6, 1.4, 1.2);
const app = p(-2.4, -1.8, 2);
const appTop = p(-2.4, -1.8, 3);
const client = p(-5, -2.6, 4);
const edge = p(-1.8, -2.6, 4);
const observe = p(5.2, -2.4, 0);
const deploy = p(-5.2, 0.8, 0);

const requestPath = `M ${f(client.x + 12)} ${f(client.y + 38)} L ${f(client.x + 12)} ${f(client.y + 88)} L ${f(appTop.x - 18)} ${f(appTop.y + 10)} L ${f(appTop.x - 18)} ${f(appTop.y + 38)} L ${f(dbTop.x - 10)} ${f(dbTop.y + 8)} L ${f(dbTop.x - 10)} ${f(dbTop.y + 30)}`;
const edgePath = `M ${f(client.x + 38)} ${f(client.y + 22)} L ${f(edge.x - 4)} ${f(edge.y + 8)} L ${f(edge.x - 4)} ${f(edge.y + 34)} L ${f(appTop.x + 18)} ${f(appTop.y + 16)}`;
const carePath = `M ${f(observe.x - 6)} ${f(observe.y - 38)} L ${f(observe.x - 70)} ${f(observe.y - 98)} L ${f(470)} ${f(402)} L ${f(400)} ${f(392)} L ${f(352)} ${f(386)}`;
const backupPath = `M ${f(db.x + 36)} ${f(db.y + 18)} L ${f(517)} ${f(586)}`;
const restorePath = `M ${f(500)} ${f(604)} L ${f(530)} ${f(616)}`;
const careLoop = `M ${f(observe.x - 4)} ${f(observe.y - 14)} L ${f(observe.x - 46)} ${f(observe.y - 60)} L ${f(690)} ${f(430)} L ${f(470)} ${f(392)} L ${f(352)} ${f(386)} L ${f(316)} ${f(440)} L ${f(380)} ${f(482)} L ${f(520)} ${f(490)}`;

const parts = [
  box({ x: -5, y: -2.6, z: 4, w: 1.8, d: 1.2, h: 1, part: "client", from: 1, detail: "screen" }),
  box({ x: -1.8, y: -2.6, z: 4, w: 2.2, d: 1.2, h: 0.6, part: "edge", from: 2 }),
  box({ x: 1.2, y: -2.6, z: 4, w: 1.3, d: 1, h: 0.5, part: "status", from: 4 }),
  box({ x: -2.4, y: -1.8, z: 2, w: 2.2, d: 1.6, h: 1, part: "app", from: 1, detail: "stack" }),
  box({ x: 1.4, y: -2, z: 2, w: 1.4, d: 1, h: 0.6, part: "queue", from: 3 }),
  box({ x: 1.4, y: -0.4, z: 2, w: 1.4, d: 1, h: 0.8, part: "worker", from: 3 }),
  box({ x: -0.6, y: 1, z: 2, w: 1.2, d: 0.8, h: 0.6, part: "autoscale", from: 4 }),
  cylinder({ x: 1.6, y: 1.4, r: 0.9, h: 1.2, part: "db", from: 1 }),
  box({ x: -1.4, y: 2.2, w: 1.4, d: 1.1, h: 0.6, part: "cache", from: 2 }),
  box({ x: 4, y: 2.4, w: 1.4, d: 1.1, h: 0.6, part: "storage", from: 2 }),
  box({ x: 2.8, y: 3.5, w: 1.2, d: 1, h: 0.6, part: "backup", from: 2 }),
  box({ x: -3.4, y: 3, w: 1.3, d: 1, h: 0.35, part: "docs", from: 3 }),
  cylinder({ x: 3.4, y: 1, r: 0.55, h: 0.9, part: "replica", from: 4 }),
  box({ x: 5.2, y: -2.4, w: 1.2, d: 1.2, h: 4.2, part: "observe", from: 2, detail: "bands" }),
  box({ x: -5.2, y: 0.8, w: 1.2, d: 2.6, h: 0.3, part: "deploy", from: 1, detail: "steps" }),
];

const labels = [
  tag({ part: "client", from: 1, num: "01", x: 390, y: 148, lx: 452, ly: 178 }),
  tag({ part: "edge", from: 2, num: "02", x: 630, y: 204, lx: 574, ly: 238 }),
  tag({ part: "app", from: 1, num: "03", x: 430, y: 294, lx: 494, ly: 318 }),
  tag({ part: "deploy", from: 1, num: "04", x: 278, y: 358, lx: 330, ly: 388 }),
  tag({ part: "db", from: 1, num: "05", x: 622, y: 502, lx: 558, ly: 520 }),
  tag({ part: "cache", from: 2, num: "06", x: 352, y: 500, lx: 416, ly: 488 }),
  tag({ part: "backup", from: 2, num: "07", x: 458, y: 642, lx: 504, ly: 600 }),
  tag({ part: "observe", from: 2, num: "08", x: 878, y: 470, lx: 814, ly: 500 }),
  tag({ part: "queue", from: 3, num: "09", x: 724, y: 362, lx: 666, ly: 390 }),
  tag({ part: "worker", from: 3, num: "10", x: 724, y: 432, lx: 620, ly: 418 }),
  tag({ part: "docs", from: 3, num: "12", x: 244, y: 470, lx: 318, ly: 470 }),
  tag({ part: "replica", from: 4, num: "13", x: 690, y: 590, lx: 630, ly: 560 }),
  tag({ part: "autoscale", from: 4, num: "14", x: 404, y: 442, lx: 474, ly: 414 }),
  tag({ part: "status", from: 4, num: "15", x: 748, y: 254, lx: 680, ly: 288 }),
];

const steady = `<g data-part="steady" data-from="5">
  <rect x="700" y="648" width="318" height="46" fill="none" stroke="#A23A1A" stroke-width=".8" stroke-dasharray="4 4"/>
  <text x="1008" y="666" text-anchor="end" class="plate__caption plate__caption--bright">THE LONG ROAD / DAY 1,000</text>
  <text x="1008" y="682" text-anchor="end" class="plate__caption">DOCUMENTED · MONITORED · MAINTAINED</text>
</g>`;

const alert = `<g data-part="alert" data-from="3">
  <circle cx="${f(observe.x + 30)}" cy="${f(observe.y - 130)}" r="4" fill="#C89E32"/>
  <line x1="${f(observe.x + 30)}" y1="${f(observe.y - 126)}" x2="${f(observe.x + 30)}" y2="${f(observe.y - 104)}" stroke="rgba(163,52,23,.5)" stroke-width=".8"/>
</g>`;

const restore = `<g data-part="restore" data-from="4">
  <circle cx="500" cy="604" r="5" fill="none" stroke="#A23A1A" stroke-width=".9"/>
  <path d="M 497 604 L 500 607 L 505 600" fill="none" stroke="#A23A1A" stroke-width="1"/>
</g>`;

export function renderPlate() {
  return `<svg class="plate" viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustrative service record plate showing a software system growing from day one to day one thousand.">
  <rect width="${W}" height="${H}" fill="#F5E0C5"/>\n  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="rgba(58,29,44,.4)" stroke-width="1"/>
  <text x="46" y="50" class="plate__caption plate__caption--bright">FIG. 02</text>
  <text x="46" y="68" class="plate__caption">A PRODUCT ON THE ROAD</text>
  <text x="46" y="84" class="plate__caption">ILLUSTRATIVE SYSTEM / NOT A CLIENT</text>
  <text x="1034" y="50" text-anchor="end" class="plate__caption plate__caption--bright">THE YATRA / SERVICE RECORD</text>
  <text x="1034" y="68" text-anchor="end" class="plate__caption">SARTHI TECHNOLOGY / THE GUIDE</text>
  <text x="1034" y="84" text-anchor="end" class="plate__caption">REV. 2026.12 / NOT TO SCALE</text>

  <polygon points="${poly(dataPlane)}" class="plate__base"/>
  <polygon points="${poly(appPlane)}" fill="rgba(245,224,197,.018)" stroke="rgba(245,224,197,.2)" stroke-width=".7" stroke-dasharray="5 6"/>
  <polygon points="${poly(edgePlane)}" fill="rgba(245,224,197,.018)" stroke="rgba(245,224,197,.2)" stroke-width=".7" stroke-dasharray="5 6"/>
  ${grid.join("")}
  ${zLines.join("")}

  <text x="76" y="168" class="plate__caption plate__caption--bright">03 / EDGE LAYER</text>
  <text x="76" y="306" class="plate__caption plate__caption--bright">02 / APP LAYER</text>
  <text x="76" y="520" class="plate__caption plate__caption--bright">01 / DATA LAYER</text>
  <text x="900" y="350" class="plate__caption">OPS / THE WATCH</text>

  ${requestPath ? route(1, requestPath, { x: 460, y: 250, text: "THE ROUTE" }) : ""}
  ${route(2, edgePath)}
  ${route(2, backupPath)}
  ${route(3, carePath)}
  ${route(4, restorePath)}
  ${route(5, careLoop, { x: 370, y: 468, text: "THE RETURN" })}
  ${signal(edge.x, edge.y - 12, 2)}
  ${signal(observe.x, observe.y - 40, 3)}
  ${signal(500, 604, 4)}

  ${parts.join("")}
  ${labels.join("")}
  ${alert}
  ${restore}
  ${steady}

  <line x1="46" y1="682" x2="360" y2="682" stroke="rgba(245,224,197,.2)" stroke-width=".7"/>
  <text x="46" y="702" class="plate__caption plate__caption--bright">LEGEND</text>
  <circle cx="58" cy="718" r="3" fill="rgba(245,224,197,.8)"/>
  <text x="68" y="722" class="plate__caption">IN SERVICE</text>
  <circle cx="180" cy="718" r="3" fill="none" stroke="rgba(245,224,197,.4)" stroke-width=".8"/>
  <text x="190" y="722" class="plate__caption">NOT YET</text>
  <line x1="278" y1="718" x2="296" y2="718" stroke="#A23A1A" stroke-width="1.4"/>
  <text x="304" y="722" class="plate__caption">CHANGED THIS STAGE</text>
  <text x="1034" y="724" text-anchor="end" class="plate__caption">DRAWING NO. SR-04 / 2026</text>
</svg>`;
}

export const plateMobileLayers = [
  {
    label: "Edge",
    parts: [
      { part: "client", label: "01 Client", from: 1 },
      { part: "edge", label: "02 Edge", from: 2 },
      { part: "status", label: "15 Status", from: 4 },
    ],
  },
  {
    label: "App",
    parts: [
      { part: "app", label: "03 App", from: 1 },
      { part: "queue", label: "09 Queue", from: 3 },
      { part: "worker", label: "10 Worker", from: 3 },
      { part: "autoscale", label: "14 Autoscale", from: 4 },
    ],
  },
  {
    label: "Data",
    parts: [
      { part: "db", label: "05 Database", from: 1 },
      { part: "cache", label: "06 Cache", from: 2 },
      { part: "backup", label: "07 Backup", from: 2 },
      { part: "replica", label: "13 Replica", from: 4 },
    ],
  },
  {
    label: "Ops",
    parts: [
      { part: "observe", label: "08 Observe", from: 2 },
      { part: "alert", label: "11 Alert", from: 3 },
      { part: "docs", label: "12 Runbook", from: 3 },
      { part: "restore", label: "16 Restore drill", from: 4 },
      { part: "steady", label: "19 Steady state", from: 5 },
    ],
  },
];
