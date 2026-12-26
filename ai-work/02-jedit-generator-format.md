# jEdit Style Format

Working note for tasks 2-6. Confirmed on 2026-12-26 from the author's properties file, as jEdit saved it (`%APPDATA%\jEdit\properties`), and from the defaults in `jedit.jar` (`org/gjt/sp/jedit/jedit.props`).

## Style values

A style is one property. Its value is up to three space-separated parts:

```
view.style.comment1=color\:\#ffcc0000
view.style.comment3=color\:\#ffff6666 bgColor\:\#ff000000
view.style.foldLine.0=color\:\#ff000000 bgColor\:\#ffdafeda style\:b
```

- `color` is the text color. `bgColor` is optional. `style` is optional; `b` is bold, `i` italic. The theme never writes `style`.
- The 22 keys are `view.style.` followed by `comment1`-`comment4`, `literal1`-`literal4`, `keyword1`-`keyword4`, `digit`, `function`, `invalid`, `label`, `markup`, `operator` and `foldLine.0`-`foldLine.3`.

## Colors and escaping

- jEdit saves colors as `#AARRGGBB`, alpha first. The descriptor's `#RRGGBBAA` has to be reordered.
- In the file, `#` and `:` are written as `\#` and `\:`. Spaces inside a value are not escaped.
- The defaults in `jedit.jar` use unescaped `#RRGGBB`; a saved file uses the escaped form.

## Text area keys

`view.bgColor`, `view.fgColor`, `view.caretColor`, `view.lineHighlightColor`, `view.selectionColor`, `view.multipleSelectionColor`, `view.selectionFgColor` (used only when `view.selectionFg=true`).

Other color keys in the author's file, not named in the PRD: `view.eolMarkerColor`, `view.wrapGuideColor`, `view.pageBreaksColor`, `view.structureHighlightColor`.

## Gutter

The author's file has no `view.gutter.*` colors, so jEdit's defaults apply, including a light background (`view.gutter.bgColor=#dbdbdb`). The PRD covers them, after R6.
