# Project Overview

## Purpose

Trond Classic is a dark editor theme: black background, amber comments, blue keywords. The project is moving from a single hand-written VS Code theme to a tool-agnostic theme descriptor, with scripts that generate native theme files for VS Code, jEdit and JetBrains IDEs from that one source.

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
- Per-language rules for Python, bash, C++ and Markdown.
- Per-target overrides where a tool cannot express a role the same way.

### Out of Scope

- Light variants.
- Editors other than the three above.
- Marketplace publishing or packaging.

## Initial Constraints

- Each tool exposes a different set of color slots, so the mapping is lossy and needs overrides.
- The VS Code output should look broadly like the existing theme, and its TextMate and semantic token scopes must stay compatible.
- jEdit settings are a Java `.properties` file. Colors are written as `\#AARRGGBB` (for example `view.bgColor=\#ff000000`). The sample jEdit file holds only editor-area colors (`view.bgColor`, `view.fgColor`, `view.caretColor`, `view.selectionColor`, `view.lineHighlightColor` and similar). It also holds machine-specific state such as window geometry and font, which the generator must not overwrite. Syntax-token colors in jEdit are styles (`view.style.*`) and are not yet confirmed.
- The JetBrains file formats are not yet confirmed.

## Initially Useful Version

The descriptor covers everything the current VS Code theme styles, through a generator that rebuilds `themes/trond-classic-color-theme.json`. A jEdit generator then emits the editor and syntax colors as properties that can be merged into a jEdit settings file.

## Current System Summary (before the change)

The repo is a VS Code extension with one theme. It has 139 workbench colors, 74 TextMate token rules and semantic token colors, with semantic highlighting on. The VS Code theme file is the only source of truth today.

## Directory Guide

### Top-Level Layout

- `themes/` - The hand-written VS Code theme (`trond-classic-color-theme.json`, about 850 lines), which shows what the descriptor must cover.
- `examples/` - Sample files in Java, Python, bash, C#, C++, TypeScript and Markdown, for checking colors by eye.
- `ai-work/` - Planning documents.

### Key Files

- `package.json` - VS Code extension manifest.
- `README.md` - Install steps, palette tables and known limitations.
