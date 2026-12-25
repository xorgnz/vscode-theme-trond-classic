# Project Scope: jEdit Generator

## Overview

Generate jEdit syntax-highlighting settings from the theme descriptor built in feature 01. The generator turns the descriptor's roles into jEdit's fixed set of general highlight categories and updates just those entries in the user's existing jEdit properties file.

## Problem Statement

jEdit has no theme file format, and its highlight colors are stored as properties among machine-specific settings. Keeping them in sync by hand with the VS Code theme is slow and error-prone.

## Target Users

The author, who uses jEdit and wants it to match the VS Code theme.

## Core Objectives

1. Map the descriptor's roles onto jEdit's 24 general styles (four fold-line levels, COMMENT1-4, DIGIT, FUNCTION, INVALID, KEYWORD1-4, LABEL, LITERAL1-4, MARKUP, OPERATOR).
2. Generate the corresponding properties entries, including the text area's base colors that the styles sit on.
3. Update only those entries in a given jEdit properties file, preserving every other setting.

## In Scope

- A `targets.jedit` block and any new agnostic roles jEdit needs, added to the descriptor.
- A jEdit mapping data file that assigns each role to its nearest jEdit style.
- A generator that writes a theme-only properties snippet.
- A merge step that updates only the theme's keys in a supplied properties file, with a backup.
- A snapshot test of the generated output.

## Explicitly Out of Scope

- Language-specific highlighting (jEdit has none) and editing jEdit mode files.
- Window chrome and Swing look-and-feel colors.
- Fonts, window geometry, dock positions and other machine-specific settings.
- Automated visual verification. The author checks the result in jEdit by hand.
- Feature 01's work, which this feature depends on.

## Assumptions and Constraints

- Feature 01 is complete first: the descriptor, the shared loader and the role hierarchy.
- The exact syntax-style entry format is confirmed against the author's jEdit during checking.
- Several descriptor roles may share one jEdit style, so the mapping file defines which role wins.
- Follows the approved architecture: the generator reads the descriptor and its own mapping file, and nothing else.
