# PRD: JetBrains Generator

## Overview

Generate a standalone JetBrains editor color scheme (`.icls`) from the theme descriptor, for PhpStorm, WebStorm, Rider, PyCharm and IntelliJ IDEA. The scheme is the descriptor's colors overlaid on a frozen generic base scheme kept in the repo.

## Goals

1. The author's JetBrains IDEs show the same highlighting as VS Code and jEdit.
2. The scheme does not change when the IDE's built-in schemes change.
3. One command builds it, together with the other targets.

## Scope Boundaries

- In scope: `targets.jetbrains` block; new agnostic roles and PHP and JS/TS refinements in the descriptor; mapping file; generator; frozen base asset; import instructions; tests.
- Out of scope: UI theme (`.theme.json`), plugin packaging, live inheritance from a built-in scheme, automated visual checks.
- Assumptions: feature 01 is complete first. The `.icls` format is confirmed by the author from an exported scheme at work.

## Requirements

### Format confirmation (blocking)

- R1. Before generator work starts, the author supplies an exported `.icls` from their work IDE, which also serves as the base asset (R6). The attribute names, color format and structure found in it are recorded as the reference for R2 to R8.

### Descriptor

- R2. The descriptor gains PHP and JS/TS refinements, alongside the existing Python, bash, C++ and Markdown ones, using the agnostic hierarchy. Each new refinement inherits its general role's color by default, so there is no visual change until it is tuned.
- R3. Any other agnostic roles JetBrains needs (editor, gutter and selection colors) are added to the descriptor. JetBrains-only details go in `targets.jetbrains`.

### Mapping and generation

- R4. `scripts/mappings/jetbrains.yaml` maps each role to the JetBrains general and per-language attribute names.
- R5. `scripts/generate-jetbrains.js` exposes a name and a generate function that returns the `.icls` content, per the generator contract. It never writes files or parses arguments.
- R6. The generator starts from the frozen base scheme in the repo and replaces the attributes the descriptor defines: syntax attributes and the core editor colors (background, text, caret, current line, selection, line numbers, gutter, whitespace, matching braces, indent guides). Everything else comes unchanged from the base.
- R7. Bold and italic are never written, even when the descriptor defines them. Backgrounds are written only for roles that have one.
- R8. The scheme has its own name, "Trond Classic", and does not refer to a built-in parent scheme.

### Output and integration

- R9. `npm run build -- jetbrains` writes `themes/jetbrains/Trond Classic.icls`, and `-- all` includes it.
- R10. The README explains importing it through Settings > Editor > Color Scheme > Import Scheme.

### Tests

- R11. Tests check the generated scheme against the base, the no-bold/italic rule, the overlay of descriptor values, and mapping errors.

## Constraints and Considerations

- Uses `TC1` (Node) and `TC2`/`TC2.1` (YAML via `yaml`). No new technology.
- Follows the approved architecture: the generator reads the descriptor, its `targets.jetbrains` block, its mapping file and the base asset. How a target stores and combines a base asset is registered in `00-architecture.md` as an open question.
- No license check is needed for the base scheme. It is a generic starting point and the author's own export.

## Risks

- The first PHP and JS/TS refinements are guesses until the real attribute list is seen in the export.
- Some IDE-specific attributes (PhpStorm, WebStorm, Rider) may not appear in a single export.

## Open Questions

- The base-asset question in `00-architecture.md` must be decided (`dvp-05`) before the generator is built.
