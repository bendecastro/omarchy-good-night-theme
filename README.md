# Good Night

[![Built with Agent Concepts](https://img.shields.io/badge/built%20with-Agent%20Concepts-cba6f7?style=flat-square&labelColor=1e1e2e)](https://github.com/bendecastro/agent-concepts)
[![Omarchy](https://img.shields.io/badge/omarchy-theme-313244?style=flat-square&labelColor=1e1e2e)](https://omarchy.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-313244?style=flat-square&labelColor=1e1e2e)](LICENSE)<br>
<sub>Built with <a href="https://github.com/bendecastro/agent-concepts"><strong>Agent Concepts</strong></a> — pressure-tested skills for coding agents.</sub>

A dark Omarchy theme built for long-session readability (`colors.toml` only) with a 4K animated wallpaper and matching static still.

![Good Night preview](preview.png)

## Install

```sh
omarchy theme install https://github.com/bendecastro/omarchy-good-night-theme.git
```

Or switch back to it later with:

```sh
omarchy theme set "Good Night"
```

## Wallpapers

Two 4K (`3840x2160`) backgrounds live in `backgrounds/`:

- `1-good-night.mp4` — default animated loop (subtle 4K kiss animation halfway through, audio stripped).
- `2-good-night.jpg` — static 4K still for cycling or lower power use.

Cycle between them from Omarchy's background switcher (`omarchy-theme-bg-next`).

## Readability

Every token in `colors.toml` is verified by `scripts/gate` using WCAG 2 contrast and OKLCH perceptual separation checks (`foreground` >= 10:1 on `background`, `foreground` >= 7:1 on `selection`, all ANSI and muted tokens >= 4.5:1 on `background`, and distinct separation between confusable pairs and `bright_*` variants).

## License

Theme configuration and verification scripts are licensed under the MIT License — see [LICENSE](LICENSE). Wallpaper artwork remains the property of its respective copyright holder.
