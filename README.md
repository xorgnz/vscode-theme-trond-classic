# Trond Classic

A dark editor theme: black background, amber comments, blue keywords. The design lives in a small set of YAML files, and scripts generate each editor's theme from them. VS Code, jEdit and JetBrains IDEs are supported.

In VS Code it styles the whole workbench (side bar, tabs, status bar, panels, widgets) as well as the editor.

## Setup

You need Node 22 or later, and at least one of the supported editors. The commands are run from WSL.

```sh
npm install
cp deploy.local.example.json deploy.local.json   # then edit the paths
npm run deploy
```

Close jEdit first (see [jEdit](#jedit)). Then reload VS Code, run **Preferences: Color Theme** and pick **Trond Classic**.

`deploy.local.json` lists what to install into on this machine, and is not committed. The example has two VS Code entries, one for jEdit and two for JetBrains IDEs:

- **Windows VS Code:** replace `<you>` with your Windows user name. A system-wide install is under `/mnt/c/Program Files/Microsoft VS Code/bin/code.cmd` instead.
- **WSL VS Code server:** works as written, once you have opened a WSL folder in VS Code at least once.
- **jEdit:** the settings file to merge the theme into. Replace `<you>` here too.
- **JetBrains:** each IDE's config folder, one entry per IDE. Replace `<you>`, and check the version in the folder name.

Delete an entry you don't want.

## jEdit

jEdit has no theme files: its colors are lines in its settings file, among your other settings. `npm run deploy` merges the theme into that file, changing only its own lines.

1. Close jEdit completely (see below). A running copy neither loads the new colors nor saves its own settings afterwards.
2. Run `npm run deploy`, or `npm run deploy -- jedit` to leave VS Code alone.
3. Start jEdit.

Before changing the file, the merge copies it to `properties.bak`. To go back, close jEdit and copy that over `properties`. A merge that would change nothing leaves both files alone.

**Closing jEdit completely.** If jEdit runs in the background (started with `-background`), closing its windows leaves it running, and "starting" it again only opens a new window. Use **File > Exit**, then check that it is gone:

```sh
/mnt/c/Windows/System32/tasklist.exe | grep -i javaw
```

Task Manager's Details tab shows it as `javaw.exe` too. Other Java programs can use that name. If jEdit will not exit, end it with `/mnt/c/Windows/System32/taskkill.exe /PID <number> /F`, using the number from that list; unsaved text is lost.

## JetBrains IDEs

For PhpStorm, WebStorm, Rider, PyCharm and IntelliJ IDEA. The theme is an editor color scheme: it colors the editor, not the IDE's window.

1. List each IDE's config folder under `jetbrains` in `deploy.local.json`. On Windows it is `%APPDATA%\JetBrains\<IDE><version>`.
2. Close those IDEs, then run `npm run deploy -- jetbrains`. This builds the scheme, copies it into each IDE's `colors` folder and sets the Markdown preview CSS. An open IDE rewrites its settings when it exits, so it must be closed.
3. Start the IDE, open **Settings > Editor > Color Scheme**, and select **Trond Classic**. This is needed only the first time.

If a scheme of that name is already there and differs, for example because you edited it in the IDE, it is first copied to `Trond Classic.icls.bak`.

To import it by hand instead:

1. Run `npm install` once, then `npm run build -- jetbrains`. This writes `themes/jetbrains/Trond Classic.icls`.
2. In the IDE, open **Settings > Editor > Color Scheme**.
3. Open the menu (gear icon) beside the **Scheme** list, choose **Import Scheme**, and pick that file. An IDE on Windows reaches a WSL folder through `\\wsl.localhost\`.
4. Check that **Trond Classic** is selected, then apply.

Importing by hand has to be repeated in each IDE, and again after changing colors.

**Markdown preview.** The preview is styled by CSS, not by the color scheme. The build writes `themes/jetbrains/markdown-preview.css`: the stylesheet in `scripts/assets/jetbrains/preview.css`, which holds fonts, spacing and borders, followed by the theme's colors. Deploy puts it in **Settings > Languages & Frameworks > Markdown > Custom CSS**, replacing what is there. The settings from before the first deploy are kept in `options/markdown.xml.bak`. To change the layout, edit the asset, not the IDE setting. By hand, paste the built file into **CSS rules**.

## Commands

| Command | What it does |
| :------ | :----------- |
| `npm run build` | Writes every editor's theme into `themes/` from the descriptor |
| `npm run build -- <editor>` | Writes one: `vscode`, `jedit` or `jetbrains` |
| `npm run deploy` | Builds, then installs into everything in `deploy.local.json` |
| `npm run deploy -- <editor>` | Installs into one: `vscode`, `jedit` or `jetbrains` |
| `npm run check` | Checks that the built theme styles everything the original theme did |
| `npm test` | Tests the loader, the generator and the coverage check, and checks sample code against VS Code's own grammars |
| `npm run swatches` | Opens a page of every color and where it is used, and lists shared colors |

## Changing colors

1. Run `npm run swatches` to see the colors and their names.
2. Change which color something uses, in the file that defines it. For example, in `descriptor/concepts.yaml`:

   ```yaml
   string: {color: blue/lighter-grey}
   ```

3. Run `npm run deploy`, then reload VS Code and restart jEdit and any JetBrains IDE.

To change what a name means everywhere it is used, edit its value in `descriptor/colors.yaml`.

Never edit the generated files in `themes/`: the next build overwrites them.

## The descriptor

| File in `descriptor/` | Holds |
| :-------------------- | :---- |
| `colors.yaml` | Every color, by name |
| `concepts.yaml` | What color each kind of thing is: editor surfaces, comments, keywords, types and so on |
| `concepts-<language>.yaml` | What one language adds or does differently |
| `editor-vscode.yaml` | Everything specific to VS Code: its names for the concepts, and the window colors |
| `editor-jedit.yaml` | Everything specific to jEdit: its color settings, and which concept each of its token styles shows |
| `editor-jetbrains.yaml` | Everything specific to JetBrains IDEs: their color and attribute names for the concepts |

Only an `editor-*.yaml` file knows about its editor.

**Color names** are `family/lightness[-fade]`, such as `blue/light` or `teal/dark-faded`. Lightness runs `darkest`, `darker`, `dark`, `base`, `light`, `lighter`, `lightest`. `-faded` and `-grey` are progressively less saturated. Grays are named by their value, such as `gray/2a`. Colors outside this scheme, such as the `heading/` gradient, can have any name.

**Concepts** form a path, such as `comment/doc/tag`. A concept without its own color or style takes its parent's.

Two rules of the design:

- Different kinds of thing get different colors. Similar kinds in different languages may share one.
- Bold, italic and underline are used only for markup, such as Markdown.

## Language support

Every language gets the general colors. Python, bash, C++, Java, C#, PHP, JavaScript, TypeScript, Markdown and YAML also have their own concepts. The rules for one language apply only to its files.

jEdit has one set of token styles for all languages, so it gets only general colors.

[examples/](examples/) has sample files for checking colors by eye.

## Layout

| Folder | Holds |
| :----- | :---- |
| `descriptor/` | The theme's design |
| `scripts/` | Build, deploy, check and swatch scripts. `scripts/fixtures/` keeps the original hand-written theme, which `npm run check` reads. `scripts/assets/` holds the base scheme the JetBrains theme is built on |
| `test/` | Tests, run by `npm test` |
| `themes/` | Generated themes, committed |
| `examples/` | Sample code |
| `ai-work/` | Planning documents |

## Limitations

- The JetBrains scheme starts from a fixed copy of the IDE's dark scheme. Console, terminal, diff and other colors the descriptor does not define come from that copy, including its bold and italic.
- There are no Rider-specific C# names in the JetBrains mapping, so some C# colors in Rider may differ from VS Code.
- jEdit's own language files decide which of its styles a piece of text gets, and they differ. For example, Java's `true`, `null` and `this` share a style with Python docstrings, so they are amber. In Java and JavaScript, `//` comments are darker than `/* */` comments.
- Some scope names in `editor-vscode.yaml` were carried over from the original theme and may not exist in the real grammars, so a few tokens may stay uncolored.
- `npm run check` confirms that each rule exists with the right color. It does not confirm that the rule wins for a given piece of code, since VS Code may prefer a more specific one. `npm test` checks this for a few samples per language, and skips that part where VS Code is not installed. To see what colors a token, run **Developer: Inspect Editor Tokens and Scopes**, then add its scope under the right concept in `editor-vscode.yaml`.
- Semantic highlighting is on. Where a language server supplies semantic tokens (for example Pylance for Python), those colors override the others.
