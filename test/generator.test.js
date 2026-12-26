// The VS Code generator: the shape of its output, run on the real descriptor.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { loadDescriptor } = require('../scripts/lib/descriptor');
const vscode = require('../scripts/generate-vscode');

// Generate once from the real descriptor, for every test
const root = path.join(__dirname, '..');
const descriptor = loadDescriptor(path.join(root, 'descriptor'));
const files = vscode.generate(descriptor);
const theme = JSON.parse(files[0].content);
const HEX = /^#[0-9A-F]{6}([0-9A-F]{2})?$/;

// Shape and content of the output
test('the generator returns one theme file with the sections VS Code reads', () =>
{
    assert.deepStrictEqual(files.map((file) => file.path), ['themes/trond-classic-color-theme.json']);
    assert.strictEqual(theme.name, descriptor.meta.name);
    assert.strictEqual(theme.type, 'dark');
    assert.strictEqual(theme.semanticHighlighting, true);
    assert.ok(theme.tokenColors.length > 0);
    assert.ok(Object.keys(theme.colors).length > 0);
    assert.ok(Object.keys(theme.semanticTokenColors).length > 0);
});

test('every color in the theme is a hex value', () =>
{
    const semantic = Object.values(theme.semanticTokenColors).map((value) => value.foreground ?? value);
    const colors = [...Object.values(theme.colors), ...theme.tokenColors.map((rule) => rule.settings.foreground).filter(Boolean), ...semantic];
    for (const color of colors) assert.match(color, HEX);
});

test('general rules come before language rules', () =>
{
    const isLanguage = theme.tokenColors.map((rule) => rule.name.includes(' '));
    assert.ok(isLanguage.includes(true));
    assert.ok(isLanguage.lastIndexOf(false) < isLanguage.indexOf(true));
});

test('only markup concepts use a font style', () =>
{
    for (const rule of theme.tokenColors)
    {
        if (rule.settings.fontStyle) assert.match(rule.name, /(^| )markup(\/|$)/);
    }
});

test('the committed theme matches the descriptor (run "npm run build" if not)', () =>
{
    const committed = fs.readFileSync(path.join(root, files[0].path), 'utf8');
    assert.strictEqual(committed.replace(/\r\n/g, '\n'), files[0].content);
});
