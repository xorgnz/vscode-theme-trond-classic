# Architecture

## Architectural Decisions

### Role taxonomy

- Status: Approved
- Source: `01-theme-descriptor`
- Decision: The descriptor defines agnostic roles in a hierarchy (for example comment, with line, block and doc beneath it, and doc tag beneath doc). A role without its own style inherits its parent's. Language-specific refinements sit in separate per-language files and either override a general role or add a role beneath a general parent.
- Context: The descriptor must be at least as expressive as the VS Code theme, while targets such as jEdit expose far fewer styles.
- Consequences: Every distinction in the current theme maps to a role. A target with fewer styles maps each role to its nearest styled ancestor. Role names must not copy VS Code scope names.

### Per-target data

- Status: Superseded
- Superseded by: Descriptor file layout
- Source: `01-theme-descriptor`
- Decision: Target-specific overrides and details with no agnostic equivalent live in a targets section, one block per target. Agnostic sections never contain a target's keys or scope names.
- Context: The VS Code theme has chrome and rules that no agnostic role can express, and later targets will need the same.
- Consequences: Adding a target adds a block and never changes the agnostic sections. A generator reads only the agnostic sections plus its own block.

### Descriptor file layout

- Status: Approved
- Source: `01-theme-descriptor`
- Decision: The descriptor is a folder of files in layers. `colors.yaml` names the colors. `concepts.yaml` gives editor-neutral concepts (the roles) their colors. One `concepts-<language>.yaml` per language overrides or adds concepts. One `editor-<target>.yaml` per target holds everything specific to that editor: how concepts map to its names, and anything only it has. Only an editor file may know about, or be structured around, its editor.
- Context: The single file mixed editor-neutral design with VS Code names, and mappings lived apart from the other target data.
- Consequences: The layers above the editor files never contain an editor's keys, scope names or concerns. Adding a target adds one editor file. Colors are referred to by name everywhere outside `colors.yaml`. The shared loader reads colors and concepts; each generator reads its own editor file.

### Language support across editors

- Status: Approved
- Source: `Project-wide`
- Decision: Every language with concepts in the descriptor is styled in every targeted editor that can style that language. Adding a language includes mapping it in each of those editor files.
- Context: The theme should look the same wherever the author works, whichever feature introduced a language.
- Consequences: A change that adds a language updates all existing editor files, and a new editor file covers all existing languages. An editor with only general, language-agnostic categories, such as jEdit, supports those categories alone: language-specific concepts are not styled there.

### Role-to-target mapping

- Status: Superseded
- Superseded by: Descriptor file layout
- Source: `01-theme-descriptor`
- Decision: Each target has a mapping data file, owned by that target's generator, that translates agnostic roles into the target's native scopes or keys. The descriptor does not contain mappings.
- Context: Role translation is stable structure, separate from the per-theme colors and exceptions in the descriptor.
- Consequences: Generators depend on the descriptor and on their own mapping file, never on each other. The coverage check depends on the generator's output, not on its internals.

### Settings-file merge responsibility

- Status: Approved
- Source: `02-jedit-generator`
- Decision: Generating a target's theme entries and applying them to an existing user settings file are separate steps, both owned by that target. The generator only produces the entries. A separate apply step merges them into a given file and runs only on request.
- Context: The jEdit generator must update a settings file that holds the author's other settings, while generation should stay testable and free of side effects.
- Consequences: Generation never reads or modifies a user's settings file. The apply step always keeps a backup and leaves unrelated content untouched. A merge utility is shared between targets only when two targets use the same file format.

### Generator contract

- Status: Approved
- Source: `Project-wide`
- Decision: Each target module exposes a name and a generate function. The build entry point holds an explicit registry of targets, loads the descriptor once, parses arguments, calls the targets and writes the files they return. Targets depend on the shared loader, the descriptor and their own editor file, not on the entry point or on each other.
- Context: The single build entry point must run one target or all of them, and later targets such as JetBrains must plug in without changing it.
- Consequences: Adding a target means writing one module and adding it to the registry. Targets never write files or parse command-line arguments themselves. Target-specific options pass through the entry point. The VS Code generator is adapted to this contract when feature 01 is implemented.

### Target base assets

- Status: Approved
- Source: `03-jetbrains-generator`
- Decision: A target that needs a static base asset owns it in its own folder under `scripts/assets/<target>/`. The generator reads the asset as one of its inputs, alongside the loader, the descriptor and its editor file. Values derived from the descriptor replace the asset's values, and values set directly in the target's editor file replace both. Anything the descriptor does not define comes unchanged from the asset, except where the target's editor file names a set of the asset's values to drop, so that they follow the editor's own fallback to the theme's general values.
- Context: The JetBrains scheme must be standalone, starting from a frozen generic scheme so IDE updates cannot change it, and the descriptor holds only the theme's own values.
- Consequences: The asset is changed only deliberately and is never regenerated from an IDE automatically. The descriptor never contains a target's bulk data. The entry point does not know about assets, so adding a target with an asset needs no entry point change.
