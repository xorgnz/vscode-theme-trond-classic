// VS Code target: turns the descriptor into a color theme. Returns file content; it writes
// nothing and reads no arguments. Everything VS Code specific comes from editor-vscode.yaml.
const path = require('path');
const { readYaml } = require('./lib/descriptor');

// Target name and output file
const name = 'vscode';
const OUTPUT = 'themes/trond-classic-color-theme.json';

// VS Code styles a scope from any less specific rule that sets a font style, so a concept
// that is plain under a styled parent has to say so.
function fontStyle(descriptor, concept, language, style)
{
    if (style.length) return style.join(' ');
    const parts = concept.split('/');
    const styledParent = parts.slice(1).some((_, i) =>
    {
        try
        {
            return descriptor.role(parts.slice(0, i + 1).join('/'), language).style.length > 0;
        }
        catch
        {
            return false; // a level of the path that is not a concept of its own
        }
    });
    return styledParent ? '' : undefined;
}

// One TextMate rule for a concept
function tokenRule(descriptor, concept, scopes, language)
{
    const { color, style } = descriptor.role(concept, language);
    return {
        name: language ? `${language} ${concept}` : concept,
        scope: scopes,
        settings: { foreground: color, fontStyle: fontStyle(descriptor, concept, language, style) },
    };
}

// Workbench colors: shared editor concepts, then VS Code's own chrome
function uiColors(descriptor, editor)
{
    const colors = {};
    for (const [concept, keys] of Object.entries(editor.editor))
    {
        const color = descriptor.editor[concept];
        if (!color) throw new Error(`editor-vscode.yaml: unknown editor concept "${concept}"`);
        for (const key of keys) colors[key] = color;
    }
    for (const [key, colorName] of Object.entries(editor.colors)) colors[key] = descriptor.color(colorName);
    return colors;
}

// Colors for semantic token types
function semanticColors(descriptor, editor)
{
    const colors = {};
    for (const [concept, types] of Object.entries(editor.semantic))
    {
        const { color, style } = descriptor.role(concept);
        for (const type of types)
        {
            colors[type] = style.length ? { foreground: color, fontStyle: style.join(' ') } : color;
        }
    }
    return colors;
}

// Returns the files to write, as paths relative to the repo root.
function generate(descriptor)
{
    const editor = readYaml(path.join(descriptor.directory, 'editor-vscode.yaml'));

    // General rules first, so that a language's rule wins a tie in VS Code.
    const tokenColors = Object.entries(editor.syntax).map(([concept, scopes]) => tokenRule(descriptor, concept, scopes));
    for (const [language, concepts] of Object.entries(editor.languages))
    {
        for (const [concept, scopes] of Object.entries(concepts))
        {
            tokenColors.push(tokenRule(descriptor, concept, scopes, language));
        }
    }

    // Assemble the theme file
    const theme = {
        $schema: editor.schema,
        name: descriptor.meta.name,
        type: descriptor.meta.type,
        semanticHighlighting: editor.semanticHighlighting,
        colors: uiColors(descriptor, editor),
        tokenColors,
        semanticTokenColors: semanticColors(descriptor, editor),
    };
    return [{ path: OUTPUT, content: `${JSON.stringify(theme, null, 2)}\n` }];
}

module.exports = { name, generate };
