# JetBrains Scheme Format

Working note for tasks 2-4. Read on 2026-12-26 from PhpStorm 2026.3.1 and WebStorm 2026.3, and from the author's saved schemes (`%APPDATA%\JetBrains\<IDE>\colors\*.icls`).

## Structure

```xml
<scheme name="..." version="142" parent_scheme="Darcula">
  <colors>
    <option name="CARET_ROW_COLOR" value="2b2d30" />
  </colors>
  <attributes>
    <option name="DEFAULT_KEYWORD">
      <value>
        <option name="FOREGROUND" value="cf8e6d" />
      </value>
    </option>
    <option name="SOME_ATTRIBUTE" baseAttributes="DEFAULT_KEYWORD" />
  </attributes>
</scheme>
```

- Colors are hex without `#`. An empty or absent value means no color.
- A text attribute's `value` can hold `FOREGROUND`, `BACKGROUND`, `FONT_TYPE` (1 bold, 2 italic; the theme never writes it), `EFFECT_COLOR`, `EFFECT_TYPE` and `ERROR_STRIPE_COLOR`.
- `baseAttributes` makes an attribute follow another one.
- Some options carry extra `deuteranopia` and `protanopia` values.
- An attribute a scheme does not list follows a fallback built into the IDE, usually a `DEFAULT_*` one.

## The base asset

`scripts/assets/jetbrains/base.icls` has 157 colors and 356 attributes and no `parent_scheme`. It was built once, by hand, as the built-in `Default`, then `Darcula`, then New UI `Dark` scheme, each with the additions plugins register for it (`additionalTextAttributes`); later ones win. Two plugin files that do not exist in the installation (`DqlAddons*`) were skipped. Some color values come from plugins that are not open source.

## Core editor colors

In `colors`: `CARET_COLOR`, `CARET_ROW_COLOR`, `SELECTION_BACKGROUND`, `SELECTION_FOREGROUND`, `GUTTER_BACKGROUND`, `LINE_NUMBERS_COLOR`, `WHITESPACES`, `INDENT_GUIDE`. In `attributes`: `TEXT` (text and background), `MATCHED_BRACE_ATTRIBUTES`.

## Per-language attributes

| Language | Prefix | In the base |
|---|---|---|
| General | `DEFAULT_` | 37 |
| PHP | `PHP_` | 6 |
| JavaScript | `JS.` | 7 |
| TypeScript | `TS.` | 2 |
| Java | `ANNOTATION_`, `INSTANCE_FIELD_`, `STATIC_` and others | shared names only |
| bash | `BASH.` | 8 |
| Markdown | `MARKDOWN_` | 13 |
| Python | `PY.` | none: no Python plugin installed |
| C++ | `OC.` | none: CLion not installed |
| C# | `ReSharper.` | none: Rider not installed |

Names that appear only in the author's saved schemes, so they are known to exist but are not in the base:

- Python: `PY.BUILTIN_NAME`, `PY.CLASS_DEFINITION`, `PY.DECORATOR`, `PY.DOC_COMMENT`, `PY.FUNC_DEFINITION`, `PY.KEYWORD`, `PY.LINE_COMMENT`, `PY.NUMBER`, `PY.OPERATION_SIGN`, `PY.PREDEFINED_USAGE`, `PY.STRING`, `PY.VALID_STRING_ESCAPE`
- C++: `OC.BLOCK_COMMENT`, `OC.CPP_KEYWORD`, `OC.DIRECTIVE`, `OC.EXTERN_VARIABLE`, `OC.FUNCTION`, `OC.GLOBAL_VARIABLE`, `OC.KEYWORD`, `OC.LINE_COMMENT`, `OC.LOCAL_VARIABLE`, `OC.NUMBER`, `OC.PARAMETER`, `OC.PROPERTY`, `OC.SELFSUPERTHIS`, `OC.STRING`, `OC.STRUCT_FIELD`
- Java: `JAVA_DOC_MARKUP`, `JAVA_INVALID_STRING_ESCAPE`, `JAVA_NUMBER`, `JAVA_OPERATION_SIGN`, `JAVA_STRING`, `JAVA_VALID_STRING_ESCAPE`
- JavaScript: `JS.INSTANCE_MEMBER_VARIABLE`
