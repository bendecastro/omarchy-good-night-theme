# ADR 0001: Good Night theme scope, readability bar, and 4K wallpaper

Date: 2026-12-18

## Status
Accepted (Variant B locked by owner 2026-12-18; 4K kiss animation motion upgrade queued as follow-up)

## Context
The owner wants a dark Omarchy theme built with Agent Concepts starting from their `7018693-paris-france` palette (improving long-session readability via OKLCH + WCAG 2 analysis, as done in Manicule) paired with a 4K-rebuilt version of their Harley Quinn kiss video wallpaper (`Harley_Quinn_55s.mp4`, previously degraded by a 720p GIF round-trip).

## Decision
- **Name and repo**: Theme name **Good Night** (`omarchy-good-night-theme`, slug `good-night`), public GitHub repo `bendecastro/omarchy-good-night-theme`, `default: deny` publish policy, and no submission to the Omarchy themes site until explicitly requested.
- **`colors.toml` only**: Drive all Omarchy surfaces from `colors.toml` with no custom `shell.toml` or per-app overrides.
- **Readability gate**: Enforce WCAG 2 contrast (`foreground` >= 10:1 on `background` and >= 7:1 on `selection`; `muted`, `dark_foreground`, `accent`, and every ANSI/bright color >= 4.5:1 on `background`) plus OKLCH ΔE separation (`red`/`orange`, `blue`/`cyan`, `red`/`magenta` >= 0.07; each `bright_<c>`/`<c>` >= 0.05; `selection`/`background` >= 0.06 and >= 1.25:1).
- **Wallpapers**: Ship `backgrounds/1-good-night.mp4` (rebuilt at 3840x2160 from the original 4K JPG + feathered high-res face kiss keyframes, audio stripped) as default and `backgrounds/2-good-night.jpg` (the untouched 4K JPG) as the static alternative.
- **Amended 2026-12-27 (owner)**: Both 4K wallpapers now share repainted resting lips, so `2-good-night.jpg` is the original JPG with only the lips changed. `1-good-night.mp4` is a 30 fps loop with one 1.9-second whole-face kiss: eyelids and brow lead, lips follow, and lip creases and shine build up gradually. This replaces the lips-only keyframe crossfade.
- **Amended 2026-12-27 (owner), wallpaper set**: `3-casino.jpg` and `4-backstage.jpg` join the two Harley wallpapers and replace three unrelated videos, so every background belongs to her world. Both are AI-made paintings kept dark, matte and sparse because the first versions looked glossy; the README says they are AI-made. The backstage bat carries the GOOD NIGHT lettering the theme is named after.
- **Amended 2026-12-28 (owner)**: The owner's reworked casino and backstage paintings replace the first pair. They fix objects that read wrongly (the chair, the stairs, the gloves, oversized props). The casino's blues are toned down to the first version's level so it stays matte.
- **Amended 2026-12-29 (owner)**: In `3-casino.jpg`, the GOOD NIGHT bat replaces the cup and pins the scarf to the table. The handle extends out of frame and the lettering falls into shadow so the pink X still draws the eye first.

## Consequences
All palette changes run through `scripts/check-palette.mjs` in `scripts/gate` alongside `omarchy agent look theme` checks.
