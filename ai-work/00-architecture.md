# Architecture

## Architectural Decisions

### Role taxonomy

- Status: Approved
- Source: `01-theme-descriptor`
- Decision: The descriptor defines agnostic roles in a hierarchy (for example comment, with line, block and doc beneath it, and doc tag beneath doc). A role without its own style inherits its parent's. Language-specific refinements sit in a separate languages section and either override a general role or add a role beneath a general parent.
- Context: The descriptor must be at least as expressive as the VS Code theme, while targets such as jEdit expose far fewer styles.
- Consequences: Every distinction in the current theme maps to a role. A target with fewer styles maps each role to its nearest styled ancestor. Role names must not copy VS Code scope names.

### Per-target data

- Status: Approved
- Source: `01-theme-descriptor`
- Decision: Target-specific overrides and details with no agnostic equivalent live in a targets section, one block per target. Agnostic sections never contain a target's keys or scope names.
- Context: The VS Code theme has chrome and rules that no agnostic role can express, and later targets will need the same.
- Consequences: Adding a target adds a block and never changes the agnostic sections. A generator reads only the agnostic sections plus its own block.

### Role-to-target mapping

- Status: Approved
- Source: `01-theme-descriptor`
- Decision: Each target has a mapping data file, owned by that target's generator, that translates agnostic roles into the target's native scopes or keys. The descriptor does not contain mappings.
- Context: Role translation is stable structure, separate from the per-theme colors and exceptions in the descriptor.
- Consequences: Generators depend on the descriptor and on their own mapping file, never on each other. The equivalence check depends on the generator's output, not on its internals.

### Settings-file merge responsibility

- Status: Approved
- Source: `02-jedit-generator`
- Decision: Generating a target's theme entries and applying them to an existing user settings file are separate steps, both owned by that target. The generator only produces the entries. A separate apply step merges them into a given file and runs only on request.
- Context: The jEdit generator must update a settings file that holds the author's other settings, while generation should stay testable and free of side effects.
- Consequences: Generation never reads or modifies a user's settings file. The apply step always keeps a backup and leaves unrelated content untouched. A merge utility is shared between targets only when two targets use the same file format.

### Generator contract

- Status: Approved
- Source: `Project-wide`
- Decision: Each target module exposes a name and a generate function. The build entry point holds an explicit registry of targets, loads the descriptor once, parses arguments, calls the targets and writes the files they return. Targets depend on the shared loader, the descriptor and their own mapping file, not on the entry point or on each other.
- Context: The single build entry point must run one target or all of them, and later targets such as JetBrains must plug in without changing it.
- Consequences: Adding a target means writing one module and adding it to the registry. Targets never write files or parse command-line arguments themselves. Target-specific options pass through the entry point. The VS Code generator is adapted to this contract when feature 01 is implemented.

### Target base assets

- Status: Approved
- Source: `03-jetbrains-generator`
- Decision: A target that needs a static base asset owns it in its own folder under `scripts/assets/<target>/`. The generator reads the asset as one of its inputs, alongside the loader, the descriptor and its mapping file. Values derived from the descriptor replace the asset's values, and the target's block in the descriptor replaces both. Anything the descriptor does not define comes unchanged from the asset.
- Context: The JetBrains scheme must be standalone, starting from a frozen generic scheme so IDE updates cannot change it, and the descriptor holds only the theme's own values.
- Consequences: The asset is changed only deliberately and is never regenerated from an IDE automatically. The descriptor never contains a target's bulk data. The entry point does not know about assets, so adding a target with an asset needs no entry point change.
