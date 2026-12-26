## Tasks

- [x] 1 - Set up tooling and preserve the reference theme
  - [x] 1.1 - Add the `yaml` dev dependency and an `npm run build` script (running `node scripts/build.js`) to `package.json`
  - [x] 1.2 - Ignore `node_modules/` in `.gitignore`
  - [x] 1.3 - Copy the current theme to `scripts/fixtures/original-theme.json` as the reference for what needs styling
  - [x] 1.4 - Check that `npm install` and `npm run build` run (the build may be a stub at this point)
- [x] 2 - Inventory the current theme into agnostic roles
  - [x] 2.1 - List every distinction the 74 token rules, 17 semantic tokens and 139 UI keys make
  - [x] 2.2 - Design the role hierarchy and language refinements, and the UI role set
  - [x] 2.3 - Record the inventory-to-role table as a working note for tasks 3 to 6
  - [x] 2.4 - Check that every token rule, semantic token and UI key has a destination role or a VS Code-only entry
- [x] 3 - Write the descriptor: palette and UI roles
  - [x] 3.1 - Create `descriptor/trond-classic.yaml` with theme metadata and the named palette
  - [x] 3.2 - Add the agnostic UI roles
  - [x] 3.3 - Check that the file parses and every role refers to a palette entry
- [x] 4 - Write the descriptor: general syntax roles
  - [x] 4.1 - Add the role hierarchy with styles (comment kinds, string and quote, keyword, number, operator, punctuation and so on)
  - [x] 4.2 - Check that no role names copy VS Code scope names
- [x] 5 - Write the descriptor: language refinements
  - [x] 5.1 - Add the Python refinements
  - [x] 5.2 - Add the bash refinements
  - [x] 5.3 - Add the C++ refinements
  - [x] 5.4 - Add the Markdown refinements (six heading levels, emphasis, code, links, quotes, lists, tables)
  - [x] 5.5 - Add the YAML refinements (keys, directives, anchors)
  - [x] 5.6 - Check each refinement against the inventory from task 2
- [x] 6 - Write the descriptor: semantic tokens and VS Code target block
  - [x] 6.1 - Add the semantic-tokens section for the 17 token types
  - [x] 6.2 - Complete the `targets.vscode` block (window chrome is in place) with details no role can express
  - [x] 6.3 - Check that the agnostic sections contain no VS Code keys or scope names
- [x] 7 - Build the shared descriptor loader
  - [x] 7.1 - Create `scripts/lib/` with a loader that parses the YAML and resolves palette references
  - [x] 7.2 - Add role resolution with inheritance and language overrides
  - [x] 7.3 - Report clear errors for unknown palette names, unknown roles and cycles
  - [x] 7.4 - Check the loader on the real descriptor
- [x] 8 - Write the VS Code mapping file
  - [x] 8.1 - Create `scripts/mappings/vscode.yaml` mapping each syntax role to its TextMate scopes
  - [x] 8.2 - Map each editor role to its workbench keys and each semantic token to its VS Code token type
  - [x] 8.3 - Check that every role in the descriptor is mapped or deliberately unmapped
- [x] 9 - Write the build entry point and VS Code generator
  - [x] 9.1 - Create `scripts/build.js`: parse arguments, load the `descriptor/` folder once, hold an explicit registry of targets, call the requested target (or all), and write the files each returns
  - [x] 9.2 - Create `scripts/generate-vscode.js` exposing a name and a generate function that returns the theme file content (no file writing, no argument parsing)
  - [x] 9.3 - Support optional input and output path arguments in the entry point, and read `descriptor/editor-vscode.yaml` in the generator
  - [x] 9.4 - Check that `npm run build -- vscode` and `npm run build -- all` run and write a valid theme, and that an unknown target fails clearly
- [x] 10 - Deploy the theme into VS Code
  - [x] 10.1 - Read VS Code command lines from a local, untracked config file, with a committed example
  - [x] 10.2 - Add `npm run deploy` to package the built extension and install it with each configured command line
  - [x] 10.3 - Check with the author that the theme appears and applies in both Windows and WSL VS Code
- [x] 11 - Write the coverage check
  - [x] 11.1 - Create `scripts/check-coverage.js` checking that every UI key and semantic token in the old theme is still styled
  - [x] 11.2 - Check every scope name in the old theme gets a color and font style (most specific match, later rules win ties) that match its role in the descriptor
  - [x] 11.3 - List old and new colors that differ noticeably in hue, for review, without failing
  - [x] 11.4 - Check that it fails on a deliberately broken theme
- [x] 12 - Reach full coverage
  - [x] 12.1 - Run the check and fix descriptor and mapping gaps until it passes
  - [x] 12.2 - Review the listed hue differences with the author
  - [x] 12.3 - Commit the regenerated theme and confirm `package.json` needs no manifest change
  - [x] 12.4 - Compare the example files in `examples/` by eye with the theme active
- [x] 13 - Update the documentation
  - [x] 13.1 - Update `README.md` for the descriptor, the build command and the layout
  - [x] 13.2 - Update `ai-work/00-project-overview.md` for the new current system
  - [x] 13.3 - Check that the README instructions work from a clean checkout
- [x] 14 - Write the tests
  - [x] 14.1 - Test role inheritance and language overrides with `node --test`
  - [x] 14.2 - Test palette resolution and error reporting
  - [x] 14.3 - Test the generator output shape and the coverage check's detection
  - [x] 14.4 - Add an `npm test` script and check that it passes
  - [x] 14.5 - Check sample code against VS Code's own grammars, skipping where VS Code is absent

## Task Details

<!-- task:1:start -->
### 1 - Set up tooling and preserve the reference theme

**Outcome:** The repo can install dev dependencies and run `npm run build`, and the original theme is preserved as the reference for what needs styling.

**Scope:** `package.json` (`devDependencies` with `yaml` per `TC2.1`, a `build` script, no change to the extension manifest fields), `.gitignore`, `scripts/fixtures/original-theme.json`.

**Acceptance criteria:**
- `npm install` succeeds and `npm run build` runs.
- `scripts/fixtures/original-theme.json` is byte-identical to the current `themes/trond-classic-color-theme.json`.
- The extension manifest fields in `package.json` are unchanged.
<!-- task:1:end -->

<!-- task:2:start -->
### 2 - Inventory the current theme into agnostic roles

**Outcome:** A reviewed table showing where each existing distinction lands in the role hierarchy, language refinements, UI roles or the VS Code-only block.

**Scope:** Analysis only, with the result kept as a working note. Follows the approved role taxonomy: a hierarchy with inheritance, and language refinements in a separate section.

**Acceptance criteria:**
- Every token rule, semantic token and UI key is accounted for.
- No role name copies a VS Code scope name or workbench key.
- Distinctions such as the four comment kinds and six heading levels are each represented.
<!-- task:2:end -->

<!-- task:3:start -->
### 3 - Write the descriptor: palette and UI roles

**Outcome:** The first part of the descriptor holds the metadata, the palette and the UI roles.

**Scope:** `descriptor/trond-classic.yaml`. Colors are defined once in the palette and referred to by name.

**Acceptance criteria:**
- The file parses.
- Every role refers to an existing palette entry.
- Colors match the original theme.

**Dependencies:** 2.
<!-- task:3:end -->

<!-- task:4:start -->
### 4 - Write the descriptor: general syntax roles

**Outcome:** The general syntax roles are defined as a hierarchy with styles.

**Scope:** Roles for comments (line, block, doc, doc tag), strings, string quotes, keywords, numbers, operators, punctuation and the other general distinctions from task 2.

**Acceptance criteria:**
- Child roles inherit from their parent unless they define their own style.
- Role names are language concepts, not VS Code scope names.

**Dependencies:** 3.
<!-- task:4:end -->

<!-- task:5:start -->
### 5 - Write the descriptor: language refinements

**Outcome:** The language-specific rules of the current theme are expressed in the languages section.

**Scope:** Python (keywords, `self`/`cls`, decorators, builtins, classes, f-string fields, escapes, string prefixes), bash (keywords, variables, options, builtins, command names), C++ (types, modifiers, preprocessor, attributes, namespaces, members, punctuation; applies only to C++ files), Markdown (six heading levels, bold, italic, inline code, links, quotes, lists, tables), YAML (keys, directives and document markers, anchors).

**Acceptance criteria:**
- Each refinement overrides a general role or adds a role beneath a general parent.
- The C++ rules still apply to C++ files only.

**Dependencies:** 4.
<!-- task:5:end -->

<!-- task:6:start -->
### 6 - Write the descriptor: semantic tokens and VS Code target block

**Outcome:** Semantic token colors have their own section, and VS Code-only details live in `targets.vscode`.

**Scope:** The 17 semantic token types as a separate section (per the PRD). The target block holds only what no agnostic role can express, such as raw scope rules and window chrome.

**Acceptance criteria:**
- Agnostic sections contain no VS Code keys or scope names.
- Anything in the target block is there for a stated reason.

**Dependencies:** 3, 4, 5.
<!-- task:6:end -->

<!-- task:7:start -->
### 7 - Build the shared descriptor loader

**Outcome:** A loader in `scripts/lib/` that every generator can reuse, so the parsing and role-resolution logic does not live inside `generate-vscode.js`.

**Scope:** Parsing with the `yaml` package, palette reference resolution, role inheritance and language overrides. The loader knows nothing about any target's native keys.

**Acceptance criteria:**
- Resolved roles carry final colors and styles.
- Unknown palette names, unknown roles and inheritance cycles produce clear errors.

**Dependencies:** 6.
<!-- task:7:end -->

<!-- task:8:start -->
### 8 - Write the VS Code mapping file

**Outcome:** A data file that owns the translation from agnostic roles to VS Code scopes and keys.

**Scope:** `scripts/mappings/vscode.yaml`. Per the approved role-to-target mapping decision, this file is owned by the VS Code generator and the descriptor holds no mappings.

**Acceptance criteria:**
- Every role is mapped or listed as deliberately unmapped.
- Scope names carried over from the old theme are kept as they are.

**Dependencies:** 2, 6.
<!-- task:8:end -->

<!-- task:9:start -->
### 9 - Write the build entry point and VS Code generator

**Outcome:** `npm run build -- vscode` writes a valid VS Code theme from the descriptor, through an entry point that later targets can plug into.

**Scope:** Follows the approved generator contract. The entry point (`scripts/build.js`) owns argument parsing, the target registry, loading the descriptor (default folder `descriptor/`, optional input folder and output path) and writing files. The VS Code generator (`scripts/generate-vscode.js`) exposes a name and a generate function, uses the loader's output and `descriptor/editor-vscode.yaml`, and returns the theme content. It depends only on the loader and the descriptor files.

**Acceptance criteria:**
- `npm run build -- vscode` and `npm run build -- all` write `themes/trond-classic-color-theme.json`.
- The output is valid JSON with the same top-level keys as the original.

**Dependencies:** 7, 8.
<!-- task:9:end -->

<!-- task:10:start -->
### 10 - Deploy the theme into VS Code

**Outcome:** On each of the author's machines, one command puts the current theme into VS Code on Windows and in WSL.

**Scope:** `npm run deploy [-- vscode]`, run from WSL. The VS Code command lines, for Windows and for the WSL server, come from `deploy.local.json`, which is not committed; an example file is committed. Installing is a separate step owned by the VS Code target and runs only on request. It packages what the extension needs (`package.json`, `themes/`, `README.md`) as a `.vsix` and installs it, leaving other extensions alone. A plain folder copy was tried and is ignored by VS Code.

**Acceptance criteria:**
- A missing config file or command line gives a clear message.
- Running it twice leaves one installed copy.
- The theme can be selected in both Windows and WSL VS Code after a reload.

**Dependencies:** 9.
<!-- task:10:end -->

<!-- task:11:start -->
### 11 - Write the coverage check

**Outcome:** `scripts/check-coverage.js` shows that the generated theme styles everything the old theme styled, and exits non-zero otherwise.

**Scope:** Takes the list of UI keys, semantic tokens and scope names from the old theme. Each must be styled by the generated theme with the color and font style of its role in the descriptor, using the most specific scope match (later rules win ties). Old colors are not expected to be kept. Separately it lists old and new colors that differ noticeably in hue, as a review aid. Depends on the generator's output, the descriptor, including `editor-vscode.yaml`.

**Acceptance criteria:**
- It reports every missing or wrong entry with the scope or key.
- Hue differences are listed and never cause a failure.
- It fails on a deliberately broken theme.

**Dependencies:** 8.
<!-- task:11:end -->

<!-- task:12:start -->
### 12 - Reach full coverage

**Outcome:** The generated theme styles everything the old one did, looks right to the author, and is committed.

**Scope:** Iterating on the descriptor files until the check passes, then reviewing the hue differences and `examples/`.

**Acceptance criteria:**
- The coverage check passes.
- Changing a palette color and running `npm run build` changes it everywhere it is used.
- The author accepts how the example files look.

**Dependencies:** 9, 11.
<!-- task:12:end -->

<!-- task:13:start -->
### 13 - Update the documentation

**Outcome:** The README and project overview describe the descriptor workflow.

**Scope:** `README.md` (layout, build command, how to edit the descriptor) and `ai-work/00-project-overview.md` (current system, directory guide).

**Acceptance criteria:**
- A new reader can edit a color and rebuild by following the README.
- The overview no longer describes the VS Code file as the source of truth.

**Dependencies:** 12.
<!-- task:13:end -->

<!-- task:14:start -->
### 14 - Write the tests

**Outcome:** Automated tests cover the loader, generator and coverage check.

**Scope:** Tests use `node --test` and need no new dependency. They sit after all implementation tasks, per the planning default.

**Acceptance criteria:**
- Tests cover role inheritance, language overrides, palette resolution and error reporting.
- Tests confirm the coverage check detects a broken theme.
- 14.5: sample code gets the intended colors under VS Code's own grammars; the test is skipped where VS Code is not installed.
- `npm test` passes.

**Dependencies:** 7, 9, 11.
<!-- task:14:end -->

## Layout change after task 8

Tasks 1 to 8 describe a single `descriptor/trond-classic.yaml` and `scripts/mappings/vscode.yaml`. Both were replaced by the layered files in `descriptor/` (PRD R5, architecture "Descriptor file layout").
