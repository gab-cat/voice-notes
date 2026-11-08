// Draws assets/logo.svg: the Voice Notes app icon.
//
// Same system as Focus Timer's "Pixel Heat" icon so the apps read as one
// suite: a dark superellipse (n = 5) on Apple's 824 px icon grid, a dim grid
// of 36 px cells on a 42 px pitch, and a glyph made of lit cells with a soft
// glow. Each app keeps its own glyph and colour. Focus Timer is a cursor lit
// yellow to green; Voice Notes is a waveform lit pink to violet, loudest in
// the middle.
//
// Deterministic (seeded), so re-running gives the same file.
// Run: bun run logo   (then `bun run icons` to rebuild the iconset and site icons)
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

// ── Shape ───────────────────────────────────────────────────────────────────

const C = 512;
const R = 412; // half of the 824 px icon body
const N = 5; // superellipse exponent, matches Focus Timer

function squircle(): string {
	const pts: string[] = [];
	const steps = 360;
	for (let i = 0; i < steps; i++) {
		const t = (i / steps) * Math.PI * 2;
		const c = Math.cos(t);
		const s = Math.sin(t);
		const x = C + R * Math.sign(c) * Math.abs(c) ** (2 / N);
		const y = C + R * Math.sign(s) * Math.abs(s) ** (2 / N);
		pts.push(`${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`);
	}
	return `${pts.join(" ")} Z`;
}

// ── Grid ────────────────────────────────────────────────────────────────────

const PITCH = 42;
const CELL = 36;
const RX = 7;
// Cells are centred on the icon, so column/row 0 sits exactly in the middle.
const at = (k: number) => C - CELL / 2 + PITCH * k;

let seed = 0x5f3759df;
function rand() {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// ── Glyph: nine bars across the full width of the icon ────────────────────

const BARS = [3, 5, 9, 15, 11, 13, 7, 5, 3]; // heights in cells, odd so they centre
const lit = new Map<string, number>(); // "col,row" -> distance from the middle row, 0..1

BARS.forEach((h, i) => {
	const col = (i - (BARS.length - 1) / 2) * 2; // a gap column between bars
	const half = (h - 1) / 2;
	for (let row = -half; row <= half; row++) lit.set(`${col},${row}`, Math.abs(row) / 7);
});

// Pink at the loud centre, violet out to the tips, deep violet at the very ends.
const RAMP = ["#ffdcf4", "#fbb8ee", "#e9a2ff", "#c78fff", "#a77bff", "#8a5ff5", "#6b45dc", "#4a2fae"];

function mix(a: string, b: string, t: number) {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

function heat(d: number) {
	// Jitter like a real level meter, so the bars feel alive rather than flat.
	const t = Math.min(1, Math.max(0, d + (rand() - 0.5) * 0.22));
	const x = t * (RAMP.length - 1);
	const i = Math.min(RAMP.length - 2, Math.floor(x));
	return mix(RAMP[i], RAMP[i + 1], x - i);
}

const rect = (col: number, row: number, fill: string, opacity?: number) =>
	`<rect x="${at(col)}" y="${at(row)}" width="${CELL}" height="${CELL}" rx="${RX}" fill="${fill}"${opacity === undefined ? "" : ` opacity="${opacity}"`}/>`;

const dim: string[] = [];
for (let row = -12; row <= 12; row++) {
	for (let col = -12; col <= 12; col++) {
		if (lit.has(`${col},${row}`)) continue;
		const r = rand();
		const o = r < 0.12 ? 0 : r > 0.9 ? 0.2 : 0.1;
		dim.push(rect(col, row, "#8b6bf6", o));
	}
}

const bright: string[] = [];
for (const [key, d] of lit) {
	const [col, row] = key.split(",").map(Number);
	bright.push(rect(col, row, heat(d)));
}

// ── SVG ─────────────────────────────────────────────────────────────────────

const shape = squircle();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<defs>
<clipPath id="vn-clip"><path d="${shape}"/></clipPath>
<filter id="vn-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="vn-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
<linearGradient id="vn-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
<linearGradient id="vn-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16141c"/><stop offset="1" stop-color="#050407"/></linearGradient>
</defs>
<path d="${shape}" transform="translate(0 12)" fill="#000" opacity=".35" filter="url(#vn-shadow)"/>
<g clip-path="url(#vn-clip)">
<rect width="1024" height="1024" fill="url(#vn-bg)"/>
${dim.join("")}
<g opacity=".7" filter="url(#vn-glow)">
${bright.join("\n")}
</g>
${bright.join("\n")}
</g>
<path d="${shape}" fill="none" stroke="url(#vn-edge)" stroke-width="4"/>
</svg>
`;

const out = join(ROOT, "assets", "logo.svg");
await writeFile(out, svg);
console.log(`Wrote ${out}`);
