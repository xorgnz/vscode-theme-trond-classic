# PRD: JetBrains Generator

## Overview

Generate a standalone JetBrains editor color scheme (`.icls`) from the theme descriptor, for PhpStorm, WebStorm, Rider, PyCharm and IntelliJ IDEA. The scheme is the descriptor's colors overlaid on a frozen generic base scheme kept in the repo.

## Goals

1. The author's JetBrains IDEs show the same highlighting as VS Code and jEdit.
2. The scheme does not change when the IDE's built-in schemes change.
3. One command builds it, together with the other targets.

## Scope Boundaries

- In scope: new agnostic roles and PHP, JS/TS, Java and C# refinements in the descriptor; the editor file `descriptor/editor-jetbrains.yaml`; generator; frozen base asset; import instructions; tests.
- Out of scope: UI theme (`.theme.json`), plugin packaging, live inheritance from a built-in scheme, automated visual checks.
- Assumptions: feature 01 is complete first. The `.icls` format is confirmed by the author from an exported scheme at work.

## Requirements

### Format confirmation (blocking)

- R1. Before generator work starts, a standalone base scheme is built by flattening the IDE's built-in New UI dark scheme and its parents, which serves as the base asset (R6). An exported scheme is not used because it inherits from a parent. The attribute names, color format and structure found in it are recorded as the reference for R2 to R8.

### Descriptor

- R2. The descriptor gains PHP, JS/TS, Java and C# refinements, alongside the existing Python, bash, C++ and Markdown ones, using the agnostic hierarchy. Each new refinement inherits its general role's color by default. The new languages are also mapped in `descriptor/editor-vscode.yaml` and in every other editor file, so all editors support them.
- R3. Any other agnostic roles JetBrains needs (editor, gutter and selection colors) are added to the descriptor. JetBrains-only details go in `descriptor/editor-jetbrains.yaml`.

### Mapping and generation

- R4. `descriptor/editor-jetbrains.yaml` maps each role to the JetBrains general and per-language attribute names.
- R5. `scripts/generate-jetbrains.js` exposes a name and a generate function that returns the `.icls` content, per the generator contract. It never writes files or parses arguments.
- R6. The generator starts from the frozen base scheme in the repo and replaces the attributes the descriptor defines: syntax attributes and the core editor colors (background, text, caret, current line, selection, line numbers, gutter, whitespace, matching braces, indent guides). For code, markup and data attributes the descriptor does not map, the base's own text color is removed, so they follow the IDE's fallback to the general colors. Which attributes count as code, markup and data is listed in `descriptor/editor-jetbrains.yaml`. Everything else, such as console, log, terminal and menu colors, comes unchanged from the base.
- R7. Bold and italic are never written, even when the descriptor defines them. Backgrounds are written only for roles that have one.
- R8. The scheme has its own name, "Trond Classic", and does not refer to a built-in parent scheme.

### Output and integration

- R9. `npm run build -- jetbrains` writes `themes/jetbrains/Trond Classic.icls`, and `-- all` includes it.
- R10. The README explains importing it through Settings > Editor > Color Scheme > Import Scheme.

### Deploy

- `npm run deploy -- jetbrains` copies the scheme into the `colors` folder of each JetBrains IDE named in the local config file. Plain `npm run deploy` covers every configured editor.

### Tests

- R11. Tests check the generated scheme against the base, the no-bold/italic rule, the overlay of descriptor values, and mapping errors.

## Constraints and Considerations

- Uses `TC1` (Node) and `TC2`/`TC2.1` (YAML via `yaml`). No new technology.
- Follows the approved architecture: the generator reads the descriptor, its editor file `descriptor/editor-jetbrains.yaml` and the base asset. How a target stores and combines a base asset is registered in `00-architecture.md` as an open question.
- No license check is needed for the base scheme. It is a generic starting point and the author's own export.

## Risks

- The first PHP, JS/TS, Java and C# refinements are guesses until the real attribute list is seen in the export.
- Some IDE-specific attributes (PhpStorm, WebStorm, Rider) may not appear in a single export.

## Open Questions

- The base-asset question in `00-architecture.md` must be decided (`dvp-05`) before the generator is built.
