// Draws assets/logo.svg: the Voice Notes app icon, a voice note.
//
// One family with Smart Sign (a fountain-pen nib) and Focus Timer (an
// hourglass): a single real object, large and solid white, its working parts
// cut out, on a squircle tile in the app's accent. Here it is a chat bubble
// with the note's waveform cut out of it. The tile is a superellipse (n = 5)
// on Apple's 824 px icon grid, lighter at the top, with a soft shadow and a
// faint inner edge. Voice Notes' accent is #684ce6.
//
// Run: bun run logo   (then `bun run icons` to rebuild the iconset and site icons)
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

const TOP = "#8068f4"; // tile gradient, a little lighter than the accent
const BOTTOM = "#33208c"; // and darker below

const C = 512;
const R = 412; // half of the 824 px icon body
const N = 5;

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

// ── Glyph ───────────────────────────────────────────────────────────────────
// White draws, black cuts (an SVG luminance mask).

const MID = 474; // vertical centre of the bubble
const BARS = [96, 180, 280, 340, 250, 160, 90]; // loudest just right of centre
const bars = BARS.map((h, i) => {
	const x = 332 + i * 60;
	return `<path d="M${x} ${MID - h / 2} L${x} ${MID + h / 2}" stroke="#000" stroke-width="34" stroke-linecap="round"/>`;
});

const glyph = [
	`<rect x="200" y="236" width="624" height="476" rx="170" fill="#fff"/>`,
	// The tail, low on the left, like a message someone sent you.
	`<path d="M300 640 L236 806 Q380 760 470 690 Z" fill="#fff"/>`,
	...bars,
].join("\n");

// ── SVG ─────────────────────────────────────────────────────────────────────

const shape = squircle();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<defs>
<clipPath id="vn-clip"><path d="${shape}"/></clipPath>
<filter id="vn-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
<linearGradient id="vn-bg" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="924"><stop offset="0" stop-color="${TOP}"/><stop offset="1" stop-color="${BOTTOM}"/></linearGradient>
<mask id="vn-glyph" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
<rect width="1024" height="1024" fill="#000"/>
${glyph}
</mask>
</defs>
<path d="${shape}" transform="translate(0 10)" fill="#000" opacity=".28" filter="url(#vn-shadow)"/>
<path d="${shape}" fill="url(#vn-bg)"/>
<g clip-path="url(#vn-clip)"><path d="${shape}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6"/></g>
<rect width="1024" height="1024" fill="#fff" mask="url(#vn-glyph)"/>
</svg>
`;

const out = join(ROOT, "assets", "logo.svg");
await writeFile(out, svg);
console.log(`Wrote ${out}`);
