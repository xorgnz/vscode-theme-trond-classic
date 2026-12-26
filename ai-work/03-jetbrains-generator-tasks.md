## Tasks

- [x] 1 - Confirm the JetBrains scheme format and capture the base asset
  - [x] 1.1 - Flatten the IDE's built-in dark scheme and its parents into one standalone scheme
  - [x] 1.2 - Record the file structure, attribute names, color format and the per-language attributes (PHP, JS/TS, Java, C#, Python, C++, bash, Markdown) found in it, as a working note
  - [x] 1.3 - Store it as the frozen base at `scripts/assets/jetbrains/base.icls`
  - [x] 1.4 - Check that the file is XML and that `TC3` still applies (if not, stop and revisit `TC3`)
- [x] 2 - Extend the descriptor for JetBrains
  - [x] 2.1 - Add PHP, JS/TS, Java and C# refinements, each inheriting its general role's color by default
  - [x] 2.2 - Add any further agnostic roles the editor colors need (gutter, whitespace, matching braces, indent guides), reusing existing roles where they fit
  - [x] 2.3 - Start `descriptor/editor-jetbrains.yaml` for anything with no agnostic equivalent
  - [x] 2.4 - Map the new languages in `descriptor/editor-vscode.yaml` and the other editor files
  - [x] 2.5 - Check that VS Code output changes only for the new languages and the agnostic sections contain no JetBrains names
- [x] 3 - Write the JetBrains editor file
  - [x] 3.1 - Create `descriptor/editor-jetbrains.yaml` mapping roles to the general and per-language attribute names found in task 1
  - [x] 3.2 - Map the core editor colors (background, text, caret, current line, selection, line numbers, gutter, whitespace, matching braces, indent guides)
  - [x] 3.3 - Check that every mapped attribute exists (in the base asset or the `known` list) and every mapped role exists in the descriptor
- [x] 4 - Write the JetBrains generator
  - [x] 4.1 - Add `@xmldom/xmldom` (`TC3`) as a dev dependency
  - [x] 4.2 - Create `scripts/generate-jetbrains.js` exposing a name and a generate function, per the generator contract
  - [x] 4.3 - Read the base asset and overlay it: descriptor-derived values replace the base, then the `descriptor/editor-jetbrains.yaml` block replaces both; remove the base's text color from unmapped code, markup and data attributes
  - [x] 4.4 - Never write bold or italic, and write backgrounds only for roles that have one
  - [x] 4.5 - Set the scheme name to "Trond Classic" with no parent scheme reference
  - [x] 4.6 - Check that the output parses as XML and keeps the base's untouched attributes
- [x] 5 - Register the target with the build entry point
  - [x] 5.1 - Add the JetBrains target to the registry in `scripts/build.js` so `npm run build -- jetbrains` writes `themes/jetbrains/Trond Classic.icls`
  - [x] 5.2 - Check that `npm run build -- all` builds every registered target
- [x] 6 - Update the documentation
  - [x] 6.1 - Add a JetBrains section to `README.md`, with the import steps (Settings > Editor > Color Scheme > Import Scheme)
  - [x] 6.2 - Update `ai-work/00-project-overview.md` for the new target and files
  - [x] 6.3 - Check that the import steps work in the author's IDE
- [x] 7 - Write the tests
  - [x] 7.1 - Test that descriptor values overlay the base, unmapped code colors are removed and the base's other attributes are unchanged
  - [x] 7.2 - Test that no bold or italic is ever written
  - [x] 7.3 - Test the precedence of the `descriptor/editor-jetbrains.yaml` block over mapped values
  - [x] 7.4 - Test mapping errors (unknown role, unknown attribute)
  - [x] 7.5 - Check that `npm test` passes
- [x] 8 - Deploy the scheme to JetBrains IDEs
  - [x] 8.1 - Create `scripts/deploy-jetbrains.js` and register it in `scripts/deploy.js`
  - [x] 8.2 - Add `jetbrains` entries to `deploy.local.example.json` and document the command
  - [x] 8.3 - Test copying, backing up and reporting bad entries
  - [x] 8.4 - Check that the deployed scheme appears in the author's IDEs

## Task Details

<!-- task:1:start -->
### 1 - Confirm the JetBrains scheme format and capture the base asset

**Outcome:** The real `.icls` structure and attribute names are known, and the frozen base asset is in the repo.

**Scope:** Built from the schemes inside the installed IDEs, because an exported scheme inherits from a parent. It becomes `scripts/assets/jetbrains/base.icls`, per the approved base-assets decision. The result is a working note plus the asset, not product code.

**Acceptance criteria:**
- The note states the structure, attribute names and color format, and lists the PHP, JS/TS, Java, C#, Python, C++, bash and Markdown attributes present.
- The asset is committed and is XML.

**Dependencies:** none (can start before feature 01 finishes).
<!-- task:1:end -->

<!-- task:2:start -->
### 2 - Extend the descriptor for JetBrains

**Outcome:** The descriptor carries every role JetBrains needs, without JetBrains names in its agnostic sections.

**Scope:** `descriptor/`. Per the approved role taxonomy, new refinements sit in per-language concept files and inherit from general roles. JetBrains-only details go in `descriptor/editor-jetbrains.yaml`.

**Acceptance criteria:**
- PHP, JS/TS, Java and C# are highlighted in VS Code and in every other supported editor.
- VS Code output for previously supported languages is unchanged.

**Dependencies:** 1; feature 01 complete.
<!-- task:2:end -->

<!-- task:3:start -->
### 3 - Write the JetBrains editor file

**Outcome:** A data file that owns the translation from roles to JetBrains attribute names.

**Scope:** `descriptor/editor-jetbrains.yaml`, per the approved descriptor file layout.

**Acceptance criteria:**
- Every mapping refers to an attribute that exists in the base or in the editor file's `known` list, which holds names confirmed from the IDEs' code or the author's saved schemes.
- Every mapped role exists in the descriptor.

**Dependencies:** 1, 2.
<!-- task:3:end -->

<!-- task:4:start -->
### 4 - Write the JetBrains generator

**Outcome:** A generate function that overlays the descriptor on the frozen base and returns the `.icls` content.

**Scope:** `scripts/generate-jetbrains.js`. Per the generator contract it returns content and does not write files or parse arguments. Per the base-assets decision it reads `scripts/assets/jetbrains/base.icls`, with precedence base < mapped descriptor values < `descriptor/editor-jetbrains.yaml`. Uses `TC3` for XML.

**Acceptance criteria:**
- Output is valid XML named "Trond Classic", with no parent scheme.
- No bold or italic is written to mapped, code, markup or data attributes. Other IDE attributes, such as console, TODO and debugger ones, keep the base's.
- Unmapped code, markup and data attributes keep no text color of their own. All other attributes the descriptor does not define are identical to the base.

**Dependencies:** 1, 3; feature 01 tasks 7 (loader) and 9 (entry point).
<!-- task:4:end -->

<!-- task:5:start -->
### 5 - Register the target with the build entry point

**Outcome:** `npm run build -- jetbrains` and `-- all` produce the scheme.

**Scope:** A registry entry in `scripts/build.js` and the output path `themes/jetbrains/Trond Classic.icls`. The entry point does not need to know about the base asset.

**Acceptance criteria:**
- The scheme is written to the expected path.
- `all` builds every target.

**Dependencies:** 4.
<!-- task:5:end -->

<!-- task:6:start -->
### 6 - Update the documentation

**Outcome:** The README and project overview cover the JetBrains target.

**Scope:** `README.md` and `ai-work/00-project-overview.md`.

**Acceptance criteria:**
- A reader can build and import the scheme following the README alone.
- The overview lists the target and its files.

**Dependencies:** 5.
<!-- task:6:end -->

<!-- task:7:start -->
### 7 - Write the tests

**Outcome:** Automated tests protect the overlay logic.

**Scope:** Tests use `node --test` (part of `TC1`). They sit after all implementation tasks.

**Acceptance criteria:**
- Overlay, precedence, no-bold/italic and mapping-error tests exist.
- `npm test` passes.

**Dependencies:** 4.
<!-- task:7:end -->

<!-- task:8:start -->
### 8 - Deploy the scheme to JetBrains IDEs

**Outcome:** `npm run deploy -- jetbrains` installs the scheme, and plain `npm run deploy` includes it.

**Scope:** `scripts/deploy-jetbrains.js`, its registry entry in `scripts/deploy.js`, the config template, the README and the project overview. Tests for the module are part of this task.

**Acceptance criteria:**
- The scheme is copied into the `colors` folder of every IDE listed under `jetbrains` in `deploy.local.json`.
- A scheme that differs is backed up first, to a name the IDE does not load.
- A missing config folder or path is reported, and the other entries are still tried.

**Dependencies:** 5.
<!-- task:8:end -->
