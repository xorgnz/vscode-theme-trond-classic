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
