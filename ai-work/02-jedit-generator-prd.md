# PRD: jEdit Generator

## Overview

Generate jEdit highlight settings from the theme descriptor (feature 01) and apply them to the author's existing jEdit properties file. jEdit has no per-language settings, only general token styles, so the generator maps descriptor roles onto those styles.

## Goals

1. jEdit highlighting matches the theme as closely as jEdit's fixed token types allow.
2. Updating the real jEdit settings never touches unrelated settings.
3. One command builds any target, or all of them.

## Scope Boundaries

- In scope: new descriptor roles; the editor file `descriptor/editor-jedit.yaml`; generator; merge into an existing properties file; unified entry point; snapshot test.
- Out of scope: language-specific highlighting, mode files, Swing chrome, fonts and geometry, bold/italic, automated visual checks.
- Assumptions: feature 01 is complete first; the author checks the result by eye in jEdit.

## Requirements

### Entry point

- R1. `scripts/build.js <target>` builds one target (`vscode`, `jedit`) or `all`. `npm run build` calls it directly, so `npm run build -- jedit` and `npm run build -- all` work. An unknown target fails with a message. Targets register with the entry point, so JetBrains can be added later without changing it.

### Mapping

- R2. `descriptor/editor-jedit.yaml` assigns descriptor roles to jEdit styles. Initial assignment, from the usage observed in jEdit's mode files and tuned by eye later:
  - COMMENT1 line comment; COMMENT2 block comment; COMMENT3 doc comment; COMMENT4 doc tag.
  - LITERAL1 string; LITERAL2 docstring and inline code; LITERAL3 strong emphasis; LITERAL4 escape and emphasis.
  - KEYWORD1 keyword; KEYWORD2 builtin, variable and preprocessor operator; KEYWORD3 type; KEYWORD4 decorator and link.
  - DIGIT number; OPERATOR operator; FUNCTION function; LABEL label; MARKUP preprocessor directive; INVALID error.
- R3. When several roles compete for one style, the editor file says which wins.

### Colors and styles

- R4. Each style gets a foreground, and a background when its role has one. Bold and italic are never written, even if the descriptor defines them.
- R5. Four fold-line level styles, with dark tinted backgrounds suited to the black theme, defined as new descriptor roles.
- R6. Text area colors: background, text, caret, current line highlight, selection background, selected-text foreground and multiple-selection, from descriptor roles (adding any that are missing).
- Text area guides: line-end markers, wrap guide, page breaks and matching-bracket highlight, from descriptor roles.
- Gutter colors (`view.gutter.*`): background, line numbers, highlighted and current line numbers, structure highlight, markers, fold markers and focus borders, from descriptor roles (adding any that are missing). Without them jEdit's light gray gutter stays beside the black text area.

### Output and merge

- R7. Generates a theme-only snippet at `themes/jedit/trond-classic.props` in jEdit's escaped format (`\#AARRGGBB` for colors).
- R8. The merge, run by deploy, updates only the theme's keys in the settings file, keeps all other lines, order and line endings, appends missing keys, and writes a `.bak` first. It warns that jEdit must be exited fully and restarted, because a running copy does not load the change.

### Deploy

- `npm run deploy -- jedit` runs the merge (R8) on each settings file named in the local config file. It is the only way the merge runs; `build` only writes files. Plain `npm run deploy` covers every configured editor.

### Tests

- R9. A snapshot test of the generated snippet, and a test that the merge preserves unrelated lines.

## Constraints and Considerations

- Uses `TC1` (Node) and `TC2`/`TC2.1` (YAML via `yaml`). No new technology.
- Follows the approved architecture: the generator reads the descriptor and its editor file `descriptor/editor-jedit.yaml`.
- Unconfirmed: the style-value syntax for a background color and the fold-line style names. A properties file saved from jEdit with those styles changed confirms them.

## Risks

- jEdit's modes assign slots differently per language, so some constructs will share colors.
- The style format could differ in the author's jEdit version.

## Open Questions

- Where the settings-file merge responsibility lives is already registered in `00-architecture.md`.
