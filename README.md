# Trond Classic

A dark VS Code color theme: black editor, amber comments, blue keywords. It styles the whole workbench (sidebar, tabs, status bar, panels, widgets) as well as the editor.

## Install

1. Copy or clone this folder into your VS Code extensions folder (`~/.vscode/extensions/trond-classic` locally, `~/.vscode-server/extensions/trond-classic` on a remote or WSL host).
2. Reload the window.
3. Open the command palette, run **Preferences: Color Theme**, and pick **Trond Classic**.

## Palette

| Element | Color |
| :------ | :---- |
| Editor background / text | `#000000` / `#FFFFFF` |
| Workbench chrome (sidebar, tabs, title bar) | `#0C0C0C`, borders `#2A2A2A` |
| Selection | `#02005A` |
| Find match | background `#700070`, active-match border `#FFA000` |
| Keywords | `#6080FF` |
| Strings / string quotes | `#B0C4E8` / `#C8FF80` |
| Numbers | `#FFFF00` |
| Operators | `#E0FFA0` |
| Parentheses and punctuation | `#FFF0C0` |

### Comments

Comments use four shades of orange, so you can tell the kinds apart:

| Kind | Color |
| :--- | :---- |
| Line comments (`//`, `#`) | `#FFA000` |
| Block comments (`/* */`, `<!-- -->`) | `#E39000` |
| Doc comments (Javadoc, JSDoc, Doxygen, `///`) and Python docstrings | `#FFB43C` |
| Doc tags (`@param`, XML doc tags) | `#FFCC70` |

## Language support

The theme has rules for Python, bash, C++ and Markdown on top of the general token colors. The C++ rules apply only to C++ files. Java, C#, TypeScript and the other languages get the general colors.

- **Python:** keywords, `self`/`cls`, decorators, builtins, classes, f-string fields, escapes and string prefixes.
- **Bash:** keywords, variables (`$VAR`, `${...}`, `$?`), options, builtins and command names.
- **C++:** types, modifiers, preprocessor directives, attributes, namespaces, members and punctuation.
- **Markdown:** headings H1 to H6 each have their own color, along with bold, italic, inline code, links, quotes, lists and tables.

## Examples

[examples/](examples/) has one sample file each for Java, Python, bash, C#, C++, TypeScript and Markdown. Open them with the theme active to check the colors.

## Limitations

- Some TextMate scope names were written from memory of the bundled grammars, so a few tokens may stay uncolored. Run **Developer: Inspect Editor Tokens and Scopes** to see a token's real scope, then add a rule to [themes/trond-classic-color-theme.json](themes/trond-classic-color-theme.json).
- Semantic highlighting is on. Where a language server supplies semantic tokens (for example Pylance for Python), those colors override the matching TextMate rules.
