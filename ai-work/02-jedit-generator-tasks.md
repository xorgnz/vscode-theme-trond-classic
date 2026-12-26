## Tasks

- [x] 1 - Confirm the jEdit style format
  - [x] 1.1 - Get a properties file saved from the author's jEdit with a background-colored style and a fold-line style changed
  - [x] 1.2 - Record the confirmed syntax for style values, backgrounds and fold-line keys, and the escaping rules, as a working note
  - [x] 1.3 - Check the note against the author's sample file (`view.*` keys and `\#AARRGGBB` colors)
- [x] 2 - Extend the descriptor for jEdit
  - [x] 2.1 - Add the agnostic roles jEdit needs: error, four fold levels, current-line highlight, selected-text foreground, multiple-selection, caret and the gutter colors (reusing existing roles where they fit)
  - [x] 2.2 - Start `descriptor/editor-jedit.yaml` for anything that has no agnostic equivalent
  - [x] 2.3 - Check that the generated VS Code theme is unchanged and that the agnostic sections contain no jEdit key names
- [x] 3 - Write the jEdit editor file
  - [x] 3.1 - Create `descriptor/editor-jedit.yaml` assigning roles to the 18 token styles (comment, literal, keyword, function, label, operator, digit, markup, invalid), following PRD R2
  - [x] 3.2 - Map the four fold-line styles, the text area color keys and the gutter color keys
  - [x] 3.3 - Define which role wins when several roles compete for one style
  - [x] 3.4 - Check that every style is mapped and every mapped role exists in the descriptor
- [x] 4 - Write the jEdit generator
  - [x] 4.1 - Create `scripts/generate-jedit.js` exposing a name and a generate function that returns the properties content, per the generator contract
  - [x] 4.2 - Resolve each style's foreground and, where its role has one, background, and write them in jEdit's escaped format
  - [x] 4.3 - Never emit bold or italic, even when the role defines them
  - [x] 4.4 - Emit the text area, current-line, selection, gutter and fold-line entries
  - [x] 4.5 - Check the generated snippet against the author's sample file format
- [x] 5 - Register the target with the build entry point
  - [x] 5.1 - Add the jEdit target to the registry in `scripts/build.js` so `npm run build -- jedit` writes `themes/jedit/trond-classic.props`
  - [x] 5.2 - Check that `npm run build -- all` builds both VS Code and jEdit
- [x] 6 - Write the apply (merge) step
  - [x] 6.1 - Create `scripts/apply-jedit.js` as a separate module owned by the jEdit target, taking the generated entries and an existing properties file
  - [x] 6.2 - Replace the values of the theme's keys in place, append any missing keys, and keep every other line, the order and the line endings
  - [x] 6.3 - Write a `.bak` copy before changing the file, and refuse to continue if the backup fails
  - [x] 6.4 - Pass `--merge <file>` from the entry point to the apply step, and print a warning that jEdit must be closed
  - [x] 6.5 - Check the merge against a copy of the author's sample file
- [x] 7 - Update the documentation
  - [x] 7.1 - Add a jEdit section to `README.md`: build, merge and the close-jEdit warning
  - [x] 7.2 - Update `ai-work/00-project-overview.md` for the new target and files
  - [x] 7.3 - Check that the README steps work against a copy of the sample file
- [x] 8 - Write the tests
  - [x] 8.1 - Snapshot test of the generated snippet
  - [x] 8.2 - Test that the merge preserves unrelated lines, ordering and line endings, appends missing keys and writes a backup
  - [x] 8.3 - Test that no bold or italic is ever written
  - [x] 8.4 - Test the competing-role rule and mapping errors
  - [x] 8.5 - Check that `npm test` passes

## Task Details

<!-- task:1:start -->
### 1 - Confirm the jEdit style format

**Outcome:** The exact jEdit syntax for style values, backgrounds and fold-line entries is known before any generator code is written.

**Scope:** A manual step with the author: save a properties file after changing a style with a background color and a fold-line style. The result is a working note, not product code.

**Acceptance criteria:**
- The note states the value syntax, the background syntax and the fold-line key names.
- The note matches the colors format in the sample file.

**Dependencies:** none (can start before feature 01 finishes).
<!-- task:1:end -->

<!-- task:2:start -->
### 2 - Extend the descriptor for jEdit

**Outcome:** The descriptor carries every role jEdit needs, without any jEdit key names in its agnostic sections.

**Scope:** `descriptor/`. New agnostic roles are added only where no existing role fits. Per the approved descriptor file layout, anything jEdit-specific goes in `descriptor/editor-jedit.yaml`.

**Acceptance criteria:**
- The generated VS Code theme is unchanged.
- New roles have sensible dark-theme colors, including the four fold levels.

**Dependencies:** 1; feature 01 complete.
<!-- task:2:end -->

<!-- task:3:start -->
### 3 - Write the jEdit editor file

**Outcome:** A data file that owns the translation from roles to jEdit styles.

**Scope:** `descriptor/editor-jedit.yaml`, per the approved descriptor file layout. The initial assignment follows PRD R2 and is tuned by eye later.

**Acceptance criteria:**
- Every jEdit style is mapped.
- Competing roles have a stated winner.

**Dependencies:** 2.
<!-- task:3:end -->

<!-- task:4:start -->
### 4 - Write the jEdit generator

**Outcome:** A generate function that turns the resolved descriptor into jEdit properties content.

**Scope:** `scripts/generate-jedit.js`. Per the generator contract it returns content and does not write files or parse arguments. It depends only on the shared loader, the descriptor and `descriptor/editor-jedit.yaml`.

**Acceptance criteria:**
- Output uses jEdit's escaped `\#AARRGGBB` form and the confirmed style syntax.
- No bold or italic is written.
- Backgrounds appear only for roles that have one.

**Dependencies:** 1, 3; feature 01 task 7 (loader) and task 9 (entry point).
<!-- task:4:end -->

<!-- task:5:start -->
### 5 - Register the target with the build entry point

**Outcome:** `npm run build -- jedit` and `npm run build -- all` produce the jEdit snippet.

**Scope:** A registry entry in `scripts/build.js` and the output path `themes/jedit/trond-classic.props`.

**Acceptance criteria:**
- The snippet is written to the expected path.
- `all` builds VS Code and jEdit.

**Dependencies:** 4.
<!-- task:5:end -->

<!-- task:6:start -->
### 6 - Write the apply (merge) step

**Outcome:** The theme's entries can be merged into the author's real jEdit properties file without disturbing anything else.

**Scope:** `scripts/apply-jedit.js`, a separate module from the generator, owned by the jEdit target, per the approved settings-file merge decision. It runs only when `--merge <file>` is passed.

**Acceptance criteria:**
- Only the theme's keys change. Other lines, ordering and line endings are preserved.
- A `.bak` copy is written first.
- A close-jEdit warning is printed.

**Dependencies:** 4, 5.
<!-- task:6:end -->

<!-- task:7:start -->
### 7 - Update the documentation

**Outcome:** The README and project overview cover the jEdit target.

**Scope:** `README.md` and `ai-work/00-project-overview.md`.

**Acceptance criteria:**
- A reader can build and merge following the README alone.
- The overview lists the jEdit generator and its files.

**Dependencies:** 6.
<!-- task:7:end -->

<!-- task:8:start -->
### 8 - Write the tests

**Outcome:** Automated tests protect the generator and the merge.

**Scope:** Tests use `node --test` (part of `TC1`). They sit after all implementation tasks.

**Acceptance criteria:**
- Snapshot, merge preservation, no-bold/italic and mapping-rule tests exist.
- `npm test` passes.

**Dependencies:** 4, 6.
<!-- task:8:end -->
