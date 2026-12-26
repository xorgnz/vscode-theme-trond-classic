# Project Overview

## Purpose

Trond Classic is a dark editor theme: black background, amber comments, blue keywords. A tool-agnostic theme descriptor is the source of truth, and scripts generate native theme files from it: for VS Code now, and for jEdit and JetBrains IDEs next.

## Intended Users

- The author, who wants one consistent look across their editors.
- Anyone who installs the VS Code theme (published as `trond.trond-classic`).

## Initial Scope

### In Scope

- A neutral descriptor holding the palette, semantic roles (comment kinds, keyword, string, number, operator, punctuation, Markdown headings and so on) and editor colors. Window chrome is styled for VS Code only.
- Generators, in this order:
  1. VS Code color theme JSON (must style everything the existing theme does).
  2. jEdit properties file.
  3. JetBrains editor color scheme (`.icls`). The author will do this one later, so it is last and not blocking.
- Per-language rules for Python, bash, C++, Markdown and YAML, with JavaScript, TypeScript, Java, C# and PHP planned. Each language is styled in every editor that can tell it apart.
- Installing the themes into the editors on the author's machines.
- Per-target overrides where a tool cannot express a role the same way.

### Out of Scope

- Light variants.
- Editors other than the three above.
- Marketplace publishing.

## Initial Constraints

- Each tool exposes a different set of color slots, so the mapping is lossy and needs overrides.
- The VS Code output should look broadly like the existing theme, and its TextMate and semantic token scopes must stay compatible.
- jEdit settings are a Java `.properties` file. Colors are written as `\#AARRGGBB` (for example `view.bgColor=\#ff000000`). The sample jEdit file holds only editor-area colors (`view.bgColor`, `view.fgColor`, `view.caretColor`, `view.selectionColor`, `view.lineHighlightColor` and similar). It also holds machine-specific state such as window geometry and font, which the generator must not overwrite. Syntax-token colors in jEdit are styles (`view.style.*`) and are not yet confirmed.
- The JetBrains file formats are not yet confirmed.

## Initially Useful Version

The descriptor covers everything the current VS Code theme styles, through a generator that rebuilds `themes/trond-classic-color-theme.json`. A jEdit generator then emits the editor and syntax colors as properties that can be merged into a jEdit settings file.

## Current System Summary

The descriptor in `descriptor/` is the source of truth, in layers: colors, editor-neutral concepts, per-language concepts, and one file per editor. A shared loader reads it, and `npm run build` generates the VS Code theme. `npm run deploy` installs that theme into VS Code on Windows and in WSL. `npm run check` confirms it styles everything the original hand-written theme did. jEdit and JetBrains generators are not built yet.

## Directory Guide

### Top-Level Layout

- `descriptor/` - The theme's design.
- `scripts/` - Build, deploy, check and swatch scripts. `lib/` holds the shared code and `fixtures/` the original hand-written theme.
- `themes/` - Generated themes. Not edited by hand.
- `examples/` - Sample files in Java, Python, bash, C#, C++, TypeScript and Markdown, for checking colors by eye.
- `ai-work/` - Planning documents.

### Key Files

- `descriptor/colors.yaml` and `descriptor/concepts.yaml` - The colors and what uses them.
- `descriptor/editor-vscode.yaml` - Everything specific to VS Code.
- `scripts/build.js` and `scripts/deploy.js` - The build and install entry points.
- `deploy.local.example.json` - Template for the untracked `deploy.local.json`.
- `package.json` - VS Code extension manifest and commands.
- `README.md` - Setup, commands and how to change colors.
