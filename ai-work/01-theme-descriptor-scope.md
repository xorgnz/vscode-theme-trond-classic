# Project Scope: Theme Descriptor

## Overview

Replace the hand-written VS Code theme with a tool-agnostic YAML descriptor and a Node script that generates the VS Code theme from it. The descriptor expresses colors in terms of language and UI concepts instead of VS Code scope names and workbench keys. It is the foundation for the jEdit and JetBrains generators in features 02 and 03.

## Problem Statement

The theme exists only as a VS Code-specific JSON file of about 850 lines, so the same look cannot be reused in jEdit or JetBrains IDEs without hand-copying colors.

## Target Users

The author, who wants one source of truth for the theme across editors, and VS Code users who install the extension from the repo.

## Core Objectives

1. Define a YAML descriptor, using agnostic concepts, that is at least as expressive as the current VS Code theme.
2. Generate a VS Code theme from it that styles everything the current one styles, with a similar look.
3. Keep the descriptor open to per-target files, so features 02 and 03 can add targets without redesigning it.

## In Scope

- The descriptor format and a descriptor file covering everything the current theme styles: palette, editor colors, VS Code window chrome (in a VS Code-only section), general syntax roles, and the Python, bash, C++, Markdown and YAML refinements.
- The semantic-highlighting rules the current theme has.
- A dependency-free Node generator script that writes `themes/trond-classic-color-theme.json`.
- A check that the generated theme styles everything the original hand-written one did.
- Repo layout: `descriptor/` for the descriptor, `scripts/` for generators, `themes/` for the committed generated theme.
- A way to carry VS Code-only details that have no agnostic equivalent.

- A deploy command that installs the theme into VS Code on the author's machines, on Windows and in WSL.

## Explicitly Out of Scope

- The jEdit generator (feature 02) and JetBrains generators (feature 03).
- Byte-for-byte reproduction of the existing theme file.
- Light variants.
- Preserving the old theme's exact colors, or which things happened to share a color.
- Marketplace packaging and publishing.

## Assumptions and Constraints

- The descriptor is YAML and the scripts run on Node, with no third-party dependencies if practical.
- `package.json` and the install path for the VS Code theme must not need to change.
- Descriptor names must not mirror VS Code scope names or workbench keys.
- Anything the current theme distinguishes, such as the four comment kinds and the six Markdown heading levels, must stay expressible.
