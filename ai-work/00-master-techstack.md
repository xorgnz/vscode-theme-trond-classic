# Master Technology Stack

## Technology Choices

- `TC1` - Node.js for build scripts
- `TC2` - YAML as the descriptor format
  - `TC2.1` - `yaml` npm package for parsing
- `TC3` - XML parsing and serialization (`@xmldom/xmldom`)

## Technology Choice Details

### TC1 - Node.js for build scripts

- Status: Approved
- Source: `01-theme-descriptor`
- Choice: Node.js runs the generators and the equivalence check. Node 24 is installed, and the scripts should stay compatible with current LTS releases.
- Rationale: Author preference, fits the VS Code ecosystem, no compile step.
- Constraints: No bundler or transpiler. Scripts run directly with `node` and `npm run`.

### TC2 - YAML as the descriptor format

- Status: Approved
- Source: `01-theme-descriptor`
- Choice: The theme descriptor is a YAML file.
- Rationale: Author choice. It is hand-editable, supports comments, and can be read by every target generator.
- Constraints: Descriptor structure is governed by the architecture record, not this file.

#### TC2.1 - `yaml` npm package for parsing

- Status: Approved
- Source: `01-theme-descriptor`
- Choice: The `yaml` npm package, as a dev dependency, parses the descriptor in the generators.
- Rationale: Full YAML 1.2 support, no transitive dependencies, actively maintained.
- Constraints: Dev dependency only. The generated theme must not need it at runtime.

### TC3 - XML parsing and serialization (`@xmldom/xmldom`)

- Status: Approved
- Source: `03-jetbrains-generator`
- Choice: The `@xmldom/xmldom` npm package, as a dev dependency, parses the frozen base `.icls` scheme, lets the generator replace attributes in it, and serializes the result.
- Rationale: Standard DOM API, preserves document order, no transitive dependencies, actively maintained.
- Constraints: Dev dependency only. Used by the JetBrains generator, not by other targets. The generated scheme is committed, so importing it needs no package. If the exported `.icls` turns out not to be XML, this choice is revisited.
