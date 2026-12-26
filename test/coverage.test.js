// The coverage check: it passes the real theme and notices each way of breaking it.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { loadDescriptor, readYaml } = require('../scripts/lib/descriptor');
const { check } = require('../scripts/check-coverage');

// The real theme, descriptor and original theme
const root = path.join(__dirname, '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const old = read('scripts/fixtures/original-theme.json');
const descriptor = loadDescriptor(path.join(root, 'descriptor'));
const editor = readYaml(path.join(root, 'descriptor', 'editor-vscode.yaml'));

// The problems found after `damage` has changed a fresh copy of the theme.
function problemsAfter(damage, mapping = editor)
{
    const theme = read('themes/trond-classic-color-theme.json');
    damage(theme);
    return check({ old, theme, descriptor, editor: mapping }).problems;
}

// Helpers for damaging a theme and reading the result
const rule = (theme, name) => theme.tokenColors.find((entry) => entry.name === name);
const assertSome = (problems, pattern) =>
    assert.ok(problems.some((problem) => pattern.test(problem)), `no problem matched ${pattern}: ${problems.join('; ')}`);

// The undamaged theme
test('the generated theme passes', () =>
{
    assert.deepStrictEqual(problemsAfter(() => { }), []);
});

// Each kind of damage
test('a removed token rule is detected', () =>
{
    const problems = problemsAfter((theme) =>
    {
        theme.tokenColors = theme.tokenColors.filter((entry) => entry.name !== 'comment');
    });
    assertSome(problems, /^scope comment:/);
});

test('a wrong token color is detected', () =>
{
    assertSome(problemsAfter((theme) => (rule(theme, 'number').settings.foreground = '#123456')), /^scope constant\.numeric: #123456/);
});

test('a wrong font style is detected', () =>
{
    assertSome(problemsAfter((theme) => (rule(theme, 'comment').settings.fontStyle = 'italic')), /^scope comment: .* italic/);
});

test('a missing UI color is detected', () =>
{
    assertSome(problemsAfter((theme) => delete theme.colors['editor.background']), /^key editor\.background: no color/);
});

test('a missing semantic color is detected', () =>
{
    const [type] = Object.keys(old.semanticTokenColors);
    assertSome(problemsAfter((theme) => delete theme.semanticTokenColors[type]), new RegExp(`^semantic ${type}:`));
});

test('semantic highlighting being off is detected', () =>
{
    assertSome(problemsAfter((theme) => (theme.semanticHighlighting = false)), /semanticHighlighting is off/);
});

test('an old name with no mapping is detected', () =>
{
    const mapping = structuredClone(editor);
    mapping.syntax.number = [];
    assertSome(problemsAfter(() => { }, mapping), /^scope constant\.numeric: not mapped/);
});
