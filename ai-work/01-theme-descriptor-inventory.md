# Theme Inventory: Roles for Feature 01

Working note for tasks 3 to 6. Source: `scripts/fixtures/original-theme.json`.

Totals: 74 token rules (206 scopes), 17 semantic tokens, 139 UI keys. Every one has a destination below, and entries sharing a role share one color and font style.

## Design

- Role paths use `/`; a child without its own style (`inherits`) takes its parent's.
- A role is general when the old rule had no language suffix or several languages use it. A role used by one language only goes in that language's section, beneath a general parent.
- The language column in the scope table tells the mapping file (task 8) which scopes belong to which language.
- No language overrides the style of a general role: where languages use the same role, their colors already agree.
- Semantic tokens stay in their own section (PRD R4).
- VS Code only: `editor.findMatchHighlightBorder` (a black border that hides the default), plus the `$schema` and `semanticHighlighting` metadata.

## Points to keep in tasks 3 to 8

- `markup/link-label` and `markup/reference` have a color and no font style.
- `markup/link/definition` has no font style of its own and inherits the underline from `markup/link`.
- `markup/bold-italic` comes from a combined selector (`markup.bold markup.italic, markup.italic markup.bold`).
- YAML has rules in the current theme but is not named in the PRD or task 5.

## General syntax roles

| Role | Style | Used by |
|---|---|---|
| `annotation` | #FFD080 | python, cpp |
| `change` | none (grouping only) |  |
| `change/added` | #60FF60 | any |
| `change/deleted` | #FF6060 | any |
| `change/modified` | #FFD040 | any |
| `comment` | #FFA000 | any |
| `comment/block` | #E39000 | any |
| `comment/doc` | #FFB43C | any |
| `comment/doc/tag` | #FFCC70 | any |
| `constant` | none (grouping only) |  |
| `constant/builtin` | #FF40FF | python, bash, cpp, yaml |
| `function` | #70FF70 | python, bash, cpp |
| `function/builtin` | #40E080 | python, bash, cpp |
| `keyword` | #6080FF | any, python, bash, cpp |
| `markup` | none (grouping only) |  |
| `markup/bold` | #E0E000 bold | any |
| `markup/bold-italic` | #2EA4F3 bold italic | any |
| `markup/code` | #D1ADFA | any, markdown |
| `markup/heading` | #52A9FF bold | any |
| `markup/italic` | #00FF73 italic | any |
| `markup/link` | #3199A6 underline | any, markdown |
| `markup/list-marker` | #FFD080 bold | markdown, any |
| `markup/quote` | #B0C4E8 italic | any, markdown |
| `markup/strikethrough` | #909090 strikethrough | any |
| `number` | #FFFF00 | any |
| `operator` | #E0FFA0 | any |
| `punctuation` | #FFF0C0 | bash, cpp, yaml |
| `punctuation/bracket` | inherits | any |
| `string` | #B0C4E8 | any |
| `string/escape` | #FFD040 | any |
| `string/placeholder` | #FFD040 | python, bash |
| `string/quote` | #C8FF80 | any |
| `string/regexp` | #FFB060 | any |
| `type` | #00B0B0 | python, cpp, yaml |
| `type/builtin` | #00D0D0 | python, cpp |
| `variable` | #FF70A0 | bash, cpp, yaml |
| `variable/member` | #D0B0FF | cpp |
| `variable/parameter` | #FFB0D0 | python, bash, cpp |
| `variable/self` | #FF9060 italic | python, cpp |

## Language refinements

| Language | Role | Style |
|---|---|---|
| bash | `annotation/option` | inherits |
| bash | `function/builtin/command` | inherits |
| bash | `variable/special` | #FF40FF |
| cpp | `keyword/modifier` | #80A0FF |
| cpp | `keyword/preprocessor` | #B080FF |
| cpp | `type/namespace` | #50C0D0 |
| markdown | `markup/code/marker` | #00D0D0 |
| markdown | `markup/delimiter` | #FFF0C0 |
| markdown | `markup/heading/1` | inherits |
| markdown | `markup/heading/2` | #42A1D3 bold |
| markdown | `markup/heading/3` | #3199A6 bold |
| markdown | `markup/heading/4` | #219178 bold |
| markdown | `markup/heading/5` | #10894B bold |
| markdown | `markup/heading/6` | #008225 bold |
| markdown | `markup/heading/marker` | #FFF0C0 bold |
| markdown | `markup/link-label` | #3199A6 |
| markdown | `markup/link/definition` | #D0B0FF |
| markdown | `markup/quote/marker` | #C8FF80 |
| markdown | `markup/reference` | #D0B0FF |
| python | `string/doc` | #FFB43C |
| python | `string/prefix` | #FFB060 |
| yaml | `annotation/anchor` | inherits |
| yaml | `keyword/directive` | #6080FF bold |
| yaml | `variable/member/key` | inherits |

## Scope to role

| Rule | Language | Role | Scopes |
|---|---|---|---|
| 1 | any | `comment` | `comment` |
| 2 | any | `comment/block` | `comment.block` |
| 3 | any | `comment/doc` | `comment.block.documentation`<br>`comment.block.javadoc`<br>`comment.line.documentation`<br>`comment.line.double-slash.documentation`<br>`comment.line.triple-slash.documentation` |
| 4 | any | `comment/doc/tag` | `comment keyword.other.documentation`<br>`comment storage.type.class`<br>`comment entity.name.tag`<br>`comment punctuation.definition.tag` |
| 5 | any | `string` | `string` |
| 6 | any | `string/quote` | `punctuation.definition.string.begin`<br>`punctuation.definition.string.end`<br>`punctuation.definition.string` |
| 7 | python | `string/doc` | `string.quoted.docstring`<br>`string.quoted.docstring punctuation.definition.string` |
| 8 | any | `number` | `constant.numeric` |
| 9 | any | `operator` | `keyword.operator` |
| 10 | any | `punctuation/bracket` | `punctuation.section.parens.begin`<br>`punctuation.section.parens.end` |
| 11 | any | `keyword` | `keyword.control` |
| 12 | python | `keyword` | `storage.type.function.python`<br>`storage.type.function.lambda.python`<br>`storage.type.function.async.python`<br>`storage.type.class.python`<br>`storage.modifier.declaration.python`<br>`keyword.control.flow.python`<br>`keyword.control.import.python`<br>`keyword.control.import.from.python`<br>`keyword.operator.logical.python`<br>`keyword.operator.expression.in.python`<br>`keyword.operator.expression.is.python`<br>`keyword.operator.expression.not.python` |
| 12 | bash | `keyword` | `keyword.control.shell`<br>`keyword.control.conditional.shell`<br>`keyword.control.loop.shell`<br>`keyword.other.shell` |
| 13 | python | `constant/builtin` | `constant.language.python`<br>`support.variable.magic.python` |
| 13 | bash | `constant/builtin` | `constant.language.shell` |
| 14 | python | `variable/self` | `variable.language.special.self.python`<br>`variable.parameter.function.language.special.self.python`<br>`variable.parameter.function.language.special.cls.python` |
| 15 | python | `annotation` | `entity.name.function.decorator.python`<br>`meta.function.decorator.python`<br>`punctuation.definition.decorator.python` |
| 16 | python | `function` | `entity.name.function.python`<br>`meta.function-call.generic.python` |
| 16 | bash | `function` | `entity.name.function.shell` |
| 17 | python | `function/builtin` | `support.function.builtin.python`<br>`support.function.magic.python` |
| 17 | bash | `function/builtin` | `support.function.builtin.shell` |
| 17 | bash | `function/builtin/command` | `entity.name.command.shell`<br>`meta.statement.command.name.shell` |
| 18 | python | `type` | `entity.name.class.python`<br>`entity.other.inherited-class.python`<br>`support.type.python`<br>`support.type.exception.python`<br>`support.class.python` |
| 19 | python | `type/builtin` | `entity.name.type.python`<br>`support.type.builtin.python` |
| 20 | python | `variable/parameter` | `variable.parameter.function.python`<br>`variable.parameter.function-call.python` |
| 20 | bash | `variable/parameter` | `variable.parameter.positional.shell` |
| 21 | bash | `variable` | `variable.other.normal.shell`<br>`variable.other.bracket.shell`<br>`variable.other.assignment.shell`<br>`variable.other.readwrite.shell`<br>`variable.other.positional.shell`<br>`punctuation.definition.variable.shell` |
| 22 | bash | `variable/special` | `variable.other.special.shell`<br>`variable.language.special.shell` |
| 23 | bash | `annotation/option` | `constant.other.option.shell`<br>`constant.other.option.dash.shell`<br>`string.unquoted.argument.shell constant.other.option` |
| 24 | any | `string/escape` | `constant.character.escape` |
| 24 | python | `string/placeholder` | `constant.character.format.placeholder.other.python`<br>`storage.type.format.python` |
| 24 | bash | `string/placeholder` | `constant.character.format.placeholder.other.shell` |
| 25 | python | `string/prefix` | `storage.type.string.python` |
| 25 | any | `string/regexp` | `string.regexp`<br>`string.regexp punctuation` |
| 26 | bash | `punctuation` | `punctuation.definition.evaluation.parens.shell`<br>`punctuation.definition.subshell.shell`<br>`punctuation.section.expansion.parameter.begin.shell`<br>`punctuation.section.expansion.parameter.end.shell`<br>`punctuation.separator.statement.shell`<br>`punctuation.separator.pipe-sign.shell` |
| 27 | cpp | `type/builtin` | `source.cpp storage.type`<br>`source.cpp support.type`<br>`source.cpp support.class` |
| 28 | cpp | `keyword` | `source.cpp storage.type.class`<br>`source.cpp storage.type.struct`<br>`source.cpp storage.type.union`<br>`source.cpp storage.type.enum`<br>`source.cpp storage.type.namespace`<br>`source.cpp storage.type.template`<br>`source.cpp storage.type.modifier.access`<br>`source.cpp keyword.other`<br>`source.cpp keyword.operator.new`<br>`source.cpp keyword.operator.delete`<br>`source.cpp keyword.operator.sizeof`<br>`source.cpp keyword.operator.alignof`<br>`source.cpp keyword.operator.typeid`<br>`source.cpp keyword.operator.cast`<br>`source.cpp keyword.operator.wordlike` |
| 29 | cpp | `keyword/modifier` | `source.cpp storage.modifier` |
| 30 | cpp | `constant/builtin` | `source.cpp constant.language` |
| 31 | cpp | `variable/self` | `source.cpp variable.language.this` |
| 32 | cpp | `keyword/preprocessor` | `source.cpp keyword.control.directive`<br>`source.cpp punctuation.definition.directive` |
| 33 | cpp | `annotation` | `source.cpp entity.name.function.preprocessor`<br>`source.cpp meta.preprocessor entity.name`<br>`source.cpp support.other.attribute`<br>`source.cpp entity.name.other.attribute` |
| 34 | cpp | `function` | `source.cpp entity.name.function` |
| 35 | cpp | `type` | `source.cpp entity.name.type`<br>`source.cpp entity.name.class`<br>`source.cpp entity.name.struct`<br>`source.cpp entity.name.enum` |
| 36 | cpp | `type/namespace` | `source.cpp entity.name.namespace`<br>`source.cpp entity.name.scope-resolution` |
| 37 | cpp | `function/builtin` | `source.cpp support.function` |
| 38 | cpp | `variable` | `source.cpp variable.other` |
| 39 | cpp | `variable/member` | `source.cpp variable.other.property`<br>`source.cpp variable.other.member` |
| 40 | cpp | `variable/parameter` | `source.cpp variable.parameter` |
| 41 | cpp | `punctuation` | `source.cpp punctuation.section.angle-brackets`<br>`source.cpp punctuation.definition.capture`<br>`source.cpp punctuation.section.block`<br>`source.cpp punctuation.terminator.statement` |
| 42 | any | `markup/heading` | `markup.heading` |
| 43 | markdown | `markup/heading/1` | `heading.1.markdown entity.name.section.markdown`<br>`markup.heading.setext.1.markdown` |
| 44 | markdown | `markup/heading/2` | `heading.2.markdown entity.name.section.markdown`<br>`markup.heading.setext.2.markdown` |
| 45 | markdown | `markup/heading/3` | `heading.3.markdown entity.name.section.markdown` |
| 46 | markdown | `markup/heading/4` | `heading.4.markdown entity.name.section.markdown` |
| 47 | markdown | `markup/heading/5` | `heading.5.markdown entity.name.section.markdown` |
| 48 | markdown | `markup/heading/6` | `heading.6.markdown entity.name.section.markdown` |
| 49 | markdown | `markup/heading/marker` | `punctuation.definition.heading.markdown`<br>`punctuation.definition.heading.setext.markdown` |
| 50 | any | `markup/bold` | `markup.bold` |
| 51 | any | `markup/italic` | `markup.italic` |
| 52 | any | `markup/bold-italic` | `markup.bold markup.italic, markup.italic markup.bold` |
| 53 | any | `markup/strikethrough` | `markup.strikethrough` |
| 54, 63, 64 | markdown | `markup/delimiter` | `punctuation.definition.bold.markdown`<br>`punctuation.definition.italic.markdown`<br>`punctuation.definition.strikethrough.markdown`<br>`punctuation.definition.link.markdown`<br>`punctuation.definition.string.begin.markdown`<br>`punctuation.definition.string.end.markdown`<br>`punctuation.definition.metadata.markdown`<br>`punctuation.definition.image.markdown`<br>`meta.separator.markdown`<br>`markup.table`<br>`punctuation.separator.table.markdown`<br>`punctuation.separator.pipe.markdown` |
| 55 | any | `markup/code` | `markup.inline.raw`<br>`markup.raw.block` |
| 55 | markdown | `markup/code` | `markup.inline.raw.string.markdown` |
| 56 | markdown | `markup/code/marker` | `punctuation.definition.raw.markdown`<br>`punctuation.definition.markdown`<br>`fenced_code.block.language`<br>`fenced_code.block.language.attributes.markdown` |
| 57 | any | `markup/quote` | `markup.quote` |
| 57 | markdown | `markup/quote` | `markup.quote.markdown` |
| 58 | markdown | `markup/quote/marker` | `punctuation.definition.quote.begin.markdown` |
| 59 | markdown | `markup/list-marker` | `punctuation.definition.list.begin.markdown`<br>`beginning.punctuation.definition.list.markdown` |
| 59 | any | `markup/list-marker` | `markup.list.numbered.bullet`<br>`markup.list.unnumbered.bullet` |
| 60 | any | `markup/link` | `markup.underline.link` |
| 60 | markdown | `markup/link` | `markup.underline.link.markdown`<br>`markup.underline.link.image.markdown` |
| 61 | markdown | `markup/link-label` | `string.other.link.title.markdown`<br>`string.other.link.description.markdown`<br>`string.other.link.description.title.markdown` |
| 62 | markdown | `markup/reference` | `constant.other.reference.link.markdown` |
| 62 | markdown | `markup/link/definition` | `meta.link.reference.def.markdown markup.underline.link` |
| 65 | any | `change/added` | `markup.inserted`<br>`markup.inserted.git_gutter` |
| 66 | any | `change/deleted` | `markup.deleted` |
| 67 | any | `change/modified` | `markup.changed` |
| 68 | yaml | `variable/member/key` | `source.yaml entity.name.tag` |
| 69 | yaml | `constant/builtin` | `source.yaml constant.language`<br>`source.yaml constant.language.boolean`<br>`source.yaml constant.language.null` |
| 70 | yaml | `punctuation` | `source.yaml punctuation.definition.block.sequence.item`<br>`source.yaml punctuation.separator.key-value`<br>`source.yaml punctuation.definition.sequence`<br>`source.yaml punctuation.definition.mapping`<br>`source.yaml punctuation.separator.sequence`<br>`source.yaml punctuation.separator.mapping`<br>`source.yaml punctuation.definition.tag` |
| 71 | yaml | `keyword/directive` | `source.yaml keyword.control.flow.block-scalar`<br>`source.yaml entity.other.document`<br>`source.yaml keyword.other.directive`<br>`source.yaml punctuation.definition.directive` |
| 72 | yaml | `annotation/anchor` | `source.yaml entity.name.type.anchor`<br>`source.yaml punctuation.definition.anchor` |
| 73 | yaml | `variable` | `source.yaml variable.other.alias`<br>`source.yaml punctuation.definition.alias` |
| 74 | yaml | `type` | `source.yaml storage.type.tag-handle`<br>`source.yaml support.type.tag` |

## UI roles

| Role | Color | Keys |
|---|---|---|
| `surface/base` | #000000 | `editor.background`<br>`tab.activeBackground`<br>`panel.background`<br>`terminal.background` |
| `surface/chrome` | #0C0C0C | `activityBar.background`<br>`sideBar.background`<br>`editorGroupHeader.tabsBackground`<br>`tab.inactiveBackground`<br>`titleBar.activeBackground`<br>`titleBar.inactiveBackground`<br>`peekViewResult.background`<br>`peekViewTitle.background` |
| `surface/section` | #161616 | `sideBarSectionHeader.background` |
| `surface/raised` | #141414 | `menu.background`<br>`editorWidget.background`<br>`editorSuggestWidget.background`<br>`editorHoverWidget.background`<br>`quickInput.background`<br>`notifications.background`<br>`textCodeBlock.background` |
| `surface/field` | #101010 | `input.background`<br>`dropdown.background` |
| `surface/hover` | #1C1C1C | `list.hoverBackground`<br>`tab.hoverBackground`<br>`menubar.selectionBackground`<br>`quickInputTitle.background`<br>`notificationCenterHeader.background` |
| `surface/preview` | #0A0A1A | `peekViewEditor.background` |
| `text/editor` | #FFFFFF | `editor.foreground` |
| `text/strong` | #FFFFFF | `activityBar.foreground`<br>`list.activeSelectionForeground`<br>`tab.activeForeground`<br>`breadcrumb.focusForeground`<br>`panelTitle.activeForeground`<br>`statusBar.foreground`<br>`statusBar.debuggingForeground`<br>`menu.selectionForeground`<br>`input.foreground`<br>`button.foreground` |
| `text/bright` | #E0E0E0 | `sideBarSectionHeader.foreground`<br>`menu.foreground`<br>`dropdown.foreground`<br>`button.secondaryForeground`<br>`notifications.foreground`<br>`terminal.foreground` |
| `text/base` | #C8C8C8 | `foreground`<br>`sideBar.foreground`<br>`titleBar.activeForeground` |
| `text/icon` | #C0C0C0 | `icon.foreground` |
| `text/unfocused` | #B0B0B0 | `tab.unfocusedActiveForeground` |
| `text/muted` | #909090 | `descriptionForeground`<br>`breadcrumb.foreground` |
| `text/inactive` | #808080 | `tab.inactiveForeground`<br>`panelTitle.inactiveForeground` |
| `text/faint` | #707070 | `activityBar.inactiveForeground`<br>`titleBar.inactiveForeground`<br>`input.placeholderForeground` |
| `text/disabled` | #606060 | `disabledForeground` |
| `text/on-accent` | #000000 | `activityBarBadge.foreground`<br>`statusBarItem.remoteForeground`<br>`badge.foreground` |
| `border/base` | #2A2A2A | `activityBar.border`<br>`sideBar.border`<br>`sideBarSectionHeader.border`<br>`editorGroupHeader.tabsBorder`<br>`editorGroup.border`<br>`tab.border`<br>`panel.border`<br>`statusBar.border`<br>`titleBar.border`<br>`pickerGroup.border` |
| `border/strong` | #3A3A3A | `input.border`<br>`dropdown.border`<br>`editorWidget.border`<br>`editorHoverWidget.border`<br>`notifications.border` |
| `border/separator` | #333333 | `tree.indentGuidesStroke`<br>`menu.separatorBackground` |
| `border/shadow` | #00000099 | `widget.shadow` |
| `accent/primary` | #FFA000 | `editor.findMatchBorder`<br>`activityBar.activeBorder`<br>`sideBarTitle.foreground`<br>`list.highlightForeground`<br>`tab.activeBorderTop`<br>`breadcrumb.activeSelectionForeground`<br>`panelTitle.activeBorder`<br>`inputOption.activeBorder`<br>`progressBar.background`<br>`editorSuggestWidget.highlightForeground`<br>`pickerGroup.foreground`<br>`terminalCursor.foreground` |
| `accent/primary-dim` | #805000 | `tab.unfocusedActiveBorderTop` |
| `accent/primary-wash` | #44300055 | `inputOption.activeBackground` |
| `accent/secondary` | #6080FF | `focusBorder`<br>`sash.hoverBorder`<br>`activityBarBadge.background`<br>`statusBarItem.remoteBackground`<br>`badge.background`<br>`peekView.border`<br>`textLink.foreground` |
| `accent/secondary-hover` | #90A8FF | `textLink.activeForeground` |
| `selection/editor` | #02005A | `editor.selectionBackground` |
| `selection/text` | #000099 | `selection.background`<br>`terminal.selectionBackground` |
| `selection/active` | #000066 | `list.activeSelectionBackground`<br>`list.focusBackground`<br>`menu.selectionBackground`<br>`editorSuggestWidget.selectedBackground`<br>`quickInputList.focusBackground` |
| `selection/inactive` | #1A1A40 | `list.inactiveSelectionBackground` |
| `highlight/line` | #333300 | `editor.lineHighlightBackground` |
| `highlight/match` | #700070 | `editor.findMatchHighlightBackground`<br>`editor.findMatchBackground` |
| `highlight/fold` | #441100 | `editor.foldBackground` |
| `button/primary` | #2040C0 | `button.background` |
| `button/primary-hover` | #3050E0 | `button.hoverBackground` |
| `button/secondary` | #262626 | `button.secondaryBackground` |
| `button/secondary-hover` | #333333 | `button.secondaryHoverBackground` |
| `statusbar/base` | #000066 | `statusBar.background` |
| `statusbar/hover` | #1A1AA0 | `statusBarItem.hoverBackground` |
| `statusbar/no-project` | #441100 | `statusBar.noFolderBackground` |
| `statusbar/debugging` | #885500 | `statusBar.debuggingBackground` |
| `scrollbar/idle` | #80808033 | `scrollbarSlider.background` |
| `scrollbar/hover` | #80808066 | `scrollbarSlider.hoverBackground` |
| `scrollbar/active` | #808080AA | `scrollbarSlider.activeBackground` |
| `state/error` | #FF6060 | `errorForeground`<br>`list.errorForeground`<br>`inputValidation.errorBorder` |
| `state/error-surface` | #330000 | `inputValidation.errorBackground` |
| `state/warning` | #FFD040 | `list.warningForeground`<br>`inputValidation.warningBorder` |
| `state/warning-surface` | #332800 | `inputValidation.warningBackground` |
| `vcs/added` | #60FF60 | `gitDecoration.addedResourceForeground`<br>`gitDecoration.untrackedResourceForeground` |
| `vcs/modified` | #FFD040 | `gitDecoration.modifiedResourceForeground` |
| `vcs/deleted` | #FF6060 | `gitDecoration.deletedResourceForeground` |
| `vcs/conflict` | #FF40FF | `gitDecoration.conflictingResourceForeground` |
| `vcs/ignored` | #606060 | `gitDecoration.ignoredResourceForeground` |
| VS Code only | #000000 | `editor.findMatchHighlightBorder` |

## Semantic tokens

| Token type | Color |
|---|---|
| `class` | #00B0B0 |
| `interface` | #00D0D0 |
| `enum` | #00E0B0 |
| `typeParameter` | #30C030 |
| `method` | #60FF60 |
| `method.static` | #00D000 |
| `property` | #D0B0FF |
| `variable` | #FF70A0 |
| `variable.readonly` | #FF40FF |
| `parameter` | #FFB0D0 |
| `function` | #70FF70 |
| `namespace` | #50C0D0 |
| `struct` | #00B0B0 |
| `type` | #00C0C0 |
| `enumMember` | #FF40FF |
| `macro` | #FFD080 |
| `decorator` | #FFD080 |
