// Renders assets/logo.svg into icon.iconset (the macOS app icon Electrobun
// picks up by default) and the site's icons. Same approach as Focus Timer.
// assets/logo.svg itself comes from scripts/build-logo.ts.
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dir, "..");
const svg = await readFile(join(ROOT, "assets", "logo.svg"));
const ICONSET_DIR = join(ROOT, "icon.iconset");

const SIZES = [
	{ name: "icon_16x16.png", px: 16 },
	{ name: "icon_16x16@2x.png", px: 32 },
	{ name: "icon_32x32.png", px: 32 },
	{ name: "icon_32x32@2x.png", px: 64 },
	{ name: "icon_128x128.png", px: 128 },
	{ name: "icon_128x128@2x.png", px: 256 },
	{ name: "icon_256x256.png", px: 256 },
	{ name: "icon_256x256@2x.png", px: 512 },
	{ name: "icon_512x512.png", px: 512 },
	{ name: "icon_512x512@2x.png", px: 1024 },
];

await rm(ICONSET_DIR, { recursive: true, force: true });
await mkdir(ICONSET_DIR, { recursive: true });
for (const { name, px } of SIZES) {
	await sharp(svg, { density: 384 }).resize(px, px).png({ compressionLevel: 9 }).toFile(join(ICONSET_DIR, name));
}
console.log(`Iconset written to ${ICONSET_DIR}`);

const SITE = [
	{ name: "icon-512.png", px: 512 },
	{ name: "icon-256.png", px: 256 },
	{ name: "apple-touch-icon.png", px: 180 },
	{ name: "favicon-64.png", px: 64 },
];
for (const { name, px } of SITE) {
	await sharp(svg, { density: 384 }).resize(px, px).png({ compressionLevel: 9 }).toFile(join(ROOT, "site", "assets", name));
}
console.log("Site icons written to site/assets");
