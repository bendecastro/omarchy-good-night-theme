#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const REQUIRED_KEYS = [
  "mode",
  "accent",
  "selection",
  "muted",
  "background",
  "dark_background",
  "darker_background",
  "lighter_background",
  "foreground",
  "dark_foreground",
  "light_foreground",
  "bright_foreground",
  "red",
  "yellow",
  "orange",
  "green",
  "cyan",
  "blue",
  "magenta",
  "brown",
  "bright_red",
  "bright_yellow",
  "bright_green",
  "bright_cyan",
  "bright_blue",
  "bright_magenta",
];

export function parseColorsToml(text) {
  const out = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^([a-z0-9_]+)\s*=\s*"([^"]*)"(?:\s*#.*)?$/.exec(line);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function srgbChannels(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function relativeLuminance(hex) {
  const [r, g, b] = srgbChannels(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function oklab(hex) {
  const [r, g, b] = srgbChannels(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function oklch(hex) {
  const { L, a, b } = oklab(hex);
  const C = Math.hypot(a, b);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { L, C, h: h < 0 ? h + 360 : h };
}

export function deltaE(hexA, hexB) {
  const x = oklab(hexA);
  const y = oklab(hexB);
  return Math.hypot(x.L - y.L, x.a - y.a, x.b - y.b);
}

export function evaluatePalette(colors) {
  const errors = [];
  for (const key of REQUIRED_KEYS) {
    if (!colors[key]) {
      errors.push({ id: `missing:${key}`, message: `Missing required key "${key}"` });
    } else if (key !== "mode" && !/^#[0-9a-f]{6}$/i.test(colors[key])) {
      errors.push({ id: `format:${key}`, message: `Key "${key}" is not #rrggbb: ${colors[key]}` });
    }
  }
  if (colors.mode && colors.mode !== "dark") {
    errors.push({ id: "mode", message: `Expected mode = "dark", got "${colors.mode}"` });
  }
  if (errors.length) return { ok: false, errors, contrast: {}, separation: {} };

  const bg = colors.background;
  const fg = colors.foreground;
  const sel = colors.selection;

  const contrastTargets = [
    ["fg_on_bg", fg, bg, 10.0],
    ["fg_on_sel", fg, sel, 7.0],
    ["muted_on_bg", colors.muted, bg, 4.5],
    ["dark_fg_on_bg", colors.dark_foreground, bg, 4.5],
    ["light_fg_on_bg", colors.light_foreground, bg, 10.0],
    ["bright_fg_on_bg", colors.bright_foreground, bg, 10.0],
    ["accent_on_bg", colors.accent, bg, 4.5],
    ["sel_on_bg", sel, bg, 1.25],
    ...["red", "yellow", "orange", "green", "cyan", "blue", "magenta", "brown",
        "bright_red", "bright_yellow", "bright_green", "bright_cyan", "bright_blue", "bright_magenta"]
      .map((k) => [`${k}_on_bg`, colors[k], bg, 4.5]),
  ];

  const contrast = {};
  for (const [id, a, b, min] of contrastTargets) {
    const ratio = Number(contrastRatio(a, b).toFixed(2));
    const pass = ratio >= min;
    contrast[id] = { a, b, ratio, min, pass };
    if (!pass) errors.push({ id, message: `${id} (${a} vs ${b}) contrast ${ratio}:1 < ${min}:1` });
  }

  const separationTargets = [
    ["red_vs_orange", colors.red, colors.orange, 0.07],
    ["blue_vs_cyan", colors.blue, colors.cyan, 0.07],
    ["red_vs_magenta", colors.red, colors.magenta, 0.07],
    ["sel_vs_bg", sel, bg, 0.06],
    ...["red", "yellow", "green", "cyan", "blue", "magenta"]
      .map((k) => [`bright_${k}_vs_${k}`, colors[`bright_${k}`], colors[k], 0.05]),
  ];

  const separation = {};
  for (const [id, a, b, min] of separationTargets) {
    const dE = Number(deltaE(a, b).toFixed(4));
    const pass = dE >= min;
    separation[id] = { a, b, deltaE: dE, min, pass };
    if (!pass) errors.push({ id, message: `${id} (${a} vs ${b}) OKLCH ΔE ${dE} < ${min}` });
  }

  return { ok: errors.length === 0, errors, contrast, separation };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const fileIdx = args.indexOf("--file");
  const target = fileIdx !== -1 ? args[fileIdx + 1] : "colors.toml";
  const text = readFileSync(resolve(target), "utf8");
  const colors = parseColorsToml(text);
  const result = evaluatePalette(colors);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`check-palette: PASS (${target})`);
  } else {
    console.error(`check-palette: FAIL (${target})`);
    for (const err of result.errors) console.error(`  - ${err.message}`);
  }
  process.exit(result.ok ? 0 : 1);
}
