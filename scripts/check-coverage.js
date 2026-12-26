// Checks that the generated VS Code theme styles everything the old hand-written theme
// styled, as the descriptor says it should. Old colors need not be kept; those that moved
// noticeably in hue are listed for review and are not failures.
// Usage: npm run check [-- <theme file>]
const fs = require('fs');
const path = require('path');
const { loadDescriptor, readYaml } = require('./lib/descriptor');
const { matcher } = require('./lib/theme-match');

const root = path.join(__dirname, '..');
const HUE_LIMIT = 30; // degrees

// Comparable text for a color and font style
const fontStyles = (value) => (value || '').split(' ').filter(Boolean).sort().join(' ');
const look = (color, style) => [color?.toUpperCase() ?? 'no color', fontStyles(style)].filter(Boolean).join(' ');

// What the descriptor and the VS Code editor file say each old name should look like.
function expectations(descriptor, editor)
{
    // TextMate scopes, general then per language
    const scopes = new Map();
    const add = (concept, list, language) =>
    {
        const { color, style } = descriptor.role(concept, language);
        const name = language ? `${language} ${concept}` : concept;
        for (const scope of list) scopes.set(scope, { concept: name, color, style: style.join(' ') });
    };
    for (const [concept, list] of Object.entries(editor.syntax)) add(concept, list);
    for (const [language, concepts] of Object.entries(editor.languages))
    {
        for (const [concept, list] of Object.entries(concepts)) add(concept, list, language);
    }

    // Semantic token types
    const semantic = new Map();
    for (const [concept, types] of Object.entries(editor.semantic))
    {
        const { color, style } = descriptor.role(concept);
        for (const type of types) semantic.set(type, { concept, color, style: style.join(' ') });
    }

    // Workbench color keys
    const keys = new Map();
    for (const [concept, list] of Object.entries(editor.editor))
    {
        for (const key of list) keys.set(key, { concept: `editor ${concept}`, color: descriptor.editor[concept] });
    }
    for (const [key, name] of Object.entries(editor.colors)) keys.set(key, { concept: name, color: descriptor.color(name) });

    return { scopes, semantic, keys };
}

// Whether two colors would read as different hues
function hueChanged(before, after)
{
    const hsl = (hex) =>
    {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
        const max = Math.max(r, g, b);
        const d = max - Math.min(r, g, b);
        let h = 0;
        if (d) h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return { h: (h * 60 + 360) % 360, chroma: d };
    };
    const [a, b] = [hsl(before), hsl(after)];

    // Grays have no hue; gaining or losing color is a change in itself.
    if (a.chroma <= 0.1 || b.chroma <= 0.1) return Math.abs(a.chroma - b.chroma) > 0.2;
    const apart = Math.abs(a.h - b.h);
    return Math.min(apart, 360 - apart) > HUE_LIMIT;
}

// Returns { problems, changes, counts }. `old` and `theme` are parsed theme files.
function check({ old, theme, descriptor, editor })
{
    // Collect what is expected, and what turns out wrong
    const expected = expectations(descriptor, editor);
    const problems = [];
    const changes = new Map();

    // Records one old name that is unmapped, wrong or changed in hue
    const compare = (kind, name, want, got, before) =>
    {
        if (!want)
        {
            problems.push(`${kind} ${name}: not mapped in editor-vscode.yaml`);
            return;
        }
        const wanted = look(want.color, want.style);
        const actual = look(got.foreground, got.fontStyle);
        if (wanted !== actual) problems.push(`${kind} ${name}: ${actual}, expected ${wanted} (${want.concept})`);
        if (before && got.foreground && hueChanged(before, got.foreground))
        {
            const change = `${before.toUpperCase()} -> ${got.foreground.toUpperCase()}`;
            changes.set(change, [...new Set([...(changes.get(change) || []), want.concept])]);
        }
    };

    // Token rules
    const oldScopes = old.tokenColors.flatMap((rule) => [rule.scope].flat());
    const before = matcher(old.tokenColors);
    const after = matcher(theme.tokenColors ?? []);
    for (const selector of oldScopes)
    {
        // A comma-separated selector is checked on its first alternative.
        const stack = selector.split(',')[0].trim().split(/\s+/);
        compare('scope', selector, expected.scopes.get(selector), after(stack), before(stack).foreground);
    }

    // Semantic colors
    const semanticOf = (value) => (typeof value === 'string' ? { foreground: value } : value ?? {});
    for (const [type, value] of Object.entries(old.semanticTokenColors))
    {
        const got = semanticOf(theme.semanticTokenColors?.[type]);
        compare('semantic', type, expected.semantic.get(type), got, semanticOf(value).foreground);
    }
    if (!theme.semanticHighlighting) problems.push('semanticHighlighting is off');

    // Workbench colors
    for (const [key, value] of Object.entries(old.colors))
    {
        compare('key', key, expected.keys.get(key), { foreground: theme.colors?.[key] }, value);
    }

    // Summarize what was checked
    const counts = {
        scopes: oldScopes.length,
        semantic: Object.keys(old.semanticTokenColors).length,
        keys: Object.keys(old.colors).length,
    };
    return { problems, changes, counts };
}

// Command line: check a theme file and report
function main([file = path.join(root, 'themes', 'trond-classic-color-theme.json')])
{
    const read = (name) => JSON.parse(fs.readFileSync(name, 'utf8'));
    const folder = path.join(root, 'descriptor');
    const { problems, changes, counts } = check({
        old: read(path.join(root, 'scripts', 'fixtures', 'original-theme.json')),
        theme: read(path.resolve(process.env.INIT_CWD || process.cwd(), file)),
        descriptor: loadDescriptor(folder),
        editor: readYaml(path.join(folder, 'editor-vscode.yaml')),
    });

    // Report hue changes, then pass or fail
    if (changes.size)
    {
        console.log(`Hue changes from the old theme, for review:`);
        for (const [change, concepts] of changes) console.log(`  ${change}  ${concepts.join(', ')}`);
    }
    const summary = `${counts.scopes} scopes, ${counts.semantic} semantic types, ${counts.keys} UI keys`;
    if (problems.length)
    {
        console.error(`Coverage check failed with ${problems.length} problem(s), checking ${summary}:`);
        for (const problem of problems) console.error(`  ${problem}`);
        process.exitCode = 1;
    }
    else
    {
        console.log(`Coverage check passed: ${summary}.`);
    }
}

module.exports = { check };

// Run only as a script, so the tests can import check()
if (require.main === module)
{
    try
    {
        main(process.argv.slice(2));
    }
    catch (error)
    {
        console.error(error.message);
        process.exitCode = 1;
    }
}
