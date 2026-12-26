# PRD: Theme Descriptor

## Overview

Replace the hand-written VS Code theme with a YAML descriptor and a dependency-free Node generator. The descriptor uses language and UI concepts, not VS Code names, and must be at least as expressive as the current theme. It is the base for features 02 (jEdit) and 03 (JetBrains).

## Goals

1. One YAML file is the source of truth for the theme's colors and styles.
2. The generated VS Code theme styles everything the old theme styled. The old theme guides roughly how each kind of text should look (operators stay yellowish), but its exact colors, and which things shared a color, are not preserved.
3. The descriptor can take target-specific sections later without a redesign.

## Scope Boundaries

- In scope: descriptor format and file; editor colors, syntax, semantic tokens, VS Code window chrome, and Python/bash/C++/Markdown/YAML refinements; Node generator; coverage check; repo layout; `npm run build`; installing into the author's VS Code with `npm run deploy`.
- Out of scope: jEdit and JetBrains generators; byte-for-byte output; light variants; marketplace publishing.
- Assumptions/constraints: YAML and Node; no third-party dependencies if practical; `package.json` manifest fields and theme path unchanged; descriptor names must not mirror VS Code scope or workbench keys.

## Requirements

### Descriptor

- R1. A named palette in `colors.yaml`. Everything else refers to colors by name, so a color is defined once.
- R2. Agnostic syntax roles that cover every distinction in the current theme, including the four comment kinds (line, block, doc, doc tag), string vs. string quote, six Markdown heading levels, and the Python, bash, C++ and YAML refinements. Each role can carry a foreground color and font style.
- R3. Agnostic editor roles for the colors behind and around code, such as background, text, current line, selection, find matches and folds. Window chrome is out of the shared theme: it is styled for VS Code only, in the VS Code target section.
- R4. The 17 semantic token types are covered by syntax concepts; the VS Code file says which concept colors which type.
- R5. Layered files: `colors.yaml`, `concepts.yaml`, one `concepts-<language>.yaml` per language and one `editor-<target>.yaml` per target, starting with `editor-vscode.yaml`. Only an editor file knows about its editor.

### Generator

- R6. `scripts/build.js <target>` is the single entry point and accepts a target name or `all`. `scripts/generate-vscode.js` is the VS Code target: it reads the `descriptor/` folder and `descriptor/editor-vscode.yaml` by default, accepts optional input folder and output path, and writes `themes/trond-classic-color-theme.json`.
- R7. Node only. If a YAML parser is needed, the descriptor is read with a small built-in parser, or the dependency is justified and recorded in the tech stack.
- R8. `npm run build` calls `scripts/build.js` directly, so `npm run build -- vscode` or `npm run build -- all` works. The generated theme is committed.
- R11. `npm run deploy` installs the theme into the VS Code extensions folders named in a local config file, on Windows and in WSL. It runs only on request.

### Verification

- R9. `scripts/check-coverage.js` checks that every UI key, semantic token and scope name the old theme styled is still styled by the generated theme, with the color and font style of its role in the descriptor. A missing or wrong style is an error. It also lists old and new colors that differ noticeably in hue, for review; these are not errors.
- R10. The old theme is kept as a reference file: the list of things that need styling and a guide to how they looked.

## Layout

`descriptor/` (YAML), `scripts/` (generator and check), `themes/` (generated theme), unchanged `package.json` manifest.

## Success Criteria

- The coverage check passes.
- Editing a palette color in the YAML and running `npm run build` changes it everywhere it is used.
- The example files are highlighted as fully as before, with each kind of text looking roughly as it did.

## Risks

- Some scope names in the current theme were written from memory and may not match real grammars, so they are carried over as-is.
- The dependency-free constraint may require a minimal YAML parser. Whether to accept one dependency is a tech-stack decision.

## Open Questions

- Role taxonomy, per-target data and role-to-target mapping are registered in `00-architecture.md` and decided in `dvp-05`.
