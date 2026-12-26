# PRD: Theme Descriptor

## Overview

Replace the hand-written VS Code theme with a YAML descriptor and a dependency-free Node generator. The descriptor uses language and UI concepts, not VS Code names, and must be at least as expressive as the current theme. It is the base for features 02 (jEdit) and 03 (JetBrains).

## Goals

1. One YAML file is the source of truth for the theme's colors and styles.
2. The generated VS Code theme is equivalent to the current one in effective colors and font styles.
3. The descriptor can take target-specific sections later without a redesign.

## Scope Boundaries

- In scope: descriptor format and file; editor colors, syntax, semantic tokens, VS Code window chrome, and Python/bash/C++/Markdown/YAML refinements; Node generator; equivalence check; repo layout; `npm run build`.
- Out of scope: jEdit and JetBrains generators; byte-for-byte output; light variants or new colors (except snapping non-gray colors to an HSL hue, saturation and lightness grid, recorded in `scripts/fixtures/color-changes.json`); marketplace publishing.
- Assumptions/constraints: YAML and Node; no third-party dependencies if practical; `package.json` manifest fields and theme path unchanged; descriptor names must not mirror VS Code scope or workbench keys.

## Requirements

### Descriptor

- R1. A named palette. Roles refer to palette entries, so a color is defined once.
- R2. Agnostic syntax roles that cover every distinction in the current theme, including the four comment kinds (line, block, doc, doc tag), string vs. string quote, six Markdown heading levels, and the Python, bash, C++ and YAML refinements. Each role can carry a foreground color and font style.
- R3. Agnostic editor roles for the colors behind and around code, such as background, text, current line, selection, find matches and folds. Window chrome is out of the shared theme: it is styled for VS Code only, in the VS Code target section.
- R4. A separate semantic-tokens section for the 17 semantic token types.
- R5. Per-target sections, starting with a VS Code section for scope lists and keys the generator needs. Other targets can add sections later.

### Generator

- R6. `scripts/build.js <target>` is the single entry point and accepts a target name or `all`. `scripts/generate-vscode.js` is the VS Code target: it reads `descriptor/trond-classic.yaml` by default, accepts optional input and output paths, and writes `themes/trond-classic-color-theme.json`.
- R7. Node only. If a YAML parser is needed, the descriptor is read with a small built-in parser, or the dependency is justified and recorded in the tech stack.
- R8. `npm run build` calls `scripts/build.js` directly, so `npm run build -- vscode` or `npm run build -- all` works. The generated theme is committed.

### Verification

- R9. `scripts/check-equivalence.js` compares the generated theme with the original hand-written theme: every UI key, every semantic token, and the winning color and font style for every scope name in either theme. Mismatches are errors, with an allowlist for intended changes.
- R10. The original theme is kept as a reference file for the check until the check passes, then the committed generated theme becomes the baseline.

## Layout

`descriptor/` (YAML), `scripts/` (generator and check), `themes/` (generated theme), unchanged `package.json` manifest.

## Success Criteria

- The equivalence check passes with an empty or justified allowlist.
- Editing a palette color in the YAML and running `npm run build` changes it everywhere it is used.
- The example files render with the same colors as before.

## Risks

- Some scope names in the current theme were written from memory and may not match real grammars, so they are carried over as-is.
- The dependency-free constraint may require a minimal YAML parser. Whether to accept one dependency is a tech-stack decision.

## Open Questions

- Role taxonomy, per-target data and role-to-target mapping are registered in `00-architecture.md` and decided in `dvp-05`.
