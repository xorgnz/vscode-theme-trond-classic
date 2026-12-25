# Project Scope: JetBrains Generator

## Overview

Generate a JetBrains editor color scheme (`.icls`) from the theme descriptor built in feature 01, so the same highlighting appears in PhpStorm, WebStorm, Rider, PyCharm and IntelliJ IDEA. The scheme is standalone: it starts from a frozen copy of a base scheme kept in the repo, with the descriptor's colors overlaid, so it is not affected if the IDE's built-in schemes change.

## Problem Statement

The author uses JetBrains IDEs at work and wants the same highlighting as in VS Code and jEdit, without maintaining a separate hand-edited scheme.

## Target Users

The author, working mainly in PhpStorm and WebStorm, and also in Rider, PyCharm and IntelliJ IDEA.

## Core Objectives

1. Generate a standalone `.icls` editor scheme from the descriptor.
2. Map the descriptor's general roles and its Python, bash, C++ and Markdown refinements onto JetBrains' per-language and general attributes. Other languages inherit from the general colors.
3. Plug into the existing build entry point so `npm run build -- jetbrains` and `-- all` include it.

## In Scope

- A `targets.jetbrains` block and any new agnostic roles JetBrains needs, added to the descriptor.
- A JetBrains mapping data file.
- A generator that returns the scheme content, per the approved generator contract.
- A frozen base scheme asset kept in the repo, used for attributes the descriptor does not define.
- Import instructions (Settings > Editor > Color Scheme > Import Scheme).
- Tests of the generated output.

## Explicitly Out of Scope

- The UI theme (`.theme.json`) for IDE chrome. It can be a later feature.
- Packaging as an installable plugin, and any Gradle or Kotlin build.
- Live inheritance from a built-in scheme such as Darcula.
- Language-specific highlighting beyond the descriptor's existing refinements.
- Automated visual verification. The author checks the result in the IDE.

## Assumptions and Constraints

- Feature 01 is complete first. The generator follows the approved architecture: it reads the descriptor, its `targets.jetbrains` block and its own mapping file.
- The exact `.icls` format and attribute names are confirmed by the author from an exported scheme at work before the generator is written.
- The source and license of the frozen base scheme need confirming before it is committed.
- Supports recent (2024 and later) IntelliJ-platform IDEs.
- Uses the approved stack: Node and YAML.
