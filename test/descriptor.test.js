// The loader: inheritance, language overrides, palette resolution and error reporting.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const YAML = require('yaml');
const { loadDescriptor, DescriptorError } = require('../scripts/lib/descriptor');

// Colors used by the sample descriptors
const palette = { red: '#ff0000', green: '#00ff00', blue: '#0000ff', 'blue/half': '#0000ff80' };

// Writes a small descriptor to a temporary folder, removed after the test, and returns its path.
function folder(t, { colors = { palette }, concepts = {}, languages = {} } = {})
{
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'descriptor-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    const write = (name, value) => fs.writeFileSync(path.join(directory, name), typeof value === 'string' ? value : YAML.stringify(value));
    write('colors.yaml', colors);
    write('concepts.yaml', { meta: { name: 'Test' }, editor: {}, syntax: {}, ...concepts });
    for (const [language, roles] of Object.entries(languages)) write(`concepts-${language}.yaml`, roles);
    return directory;
}

// A small descriptor that exercises inheritance and overrides
const sample = {
    concepts: {
        editor: { background: 'blue/half' },
        syntax: {
            comment: { color: 'red', style: ['italic'] },
            'comment/doc': { color: 'green' },
            'comment/doc/tag': {},
            'comment/plain': { style: [] },
            markup: {},
        },
    },
    languages: {
        python: { comment: { color: 'blue' }, 'comment/doc': { style: ['bold'] }, 'comment/extra': {} },
    },
};

// Inheritance and language overrides
test('a concept takes color and style separately from its parent path', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.deepStrictEqual(role('comment/doc'), { color: '#00FF00', style: ['italic'] });
    assert.deepStrictEqual(role('comment/doc/tag'), { color: '#00FF00', style: ['italic'] });
});

test('an empty style list means plain under a styled parent', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.deepStrictEqual(role('comment/plain'), { color: '#FF0000', style: [] });
});

test('a grouping concept has no color of its own', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.deepStrictEqual(role('markup'), { color: undefined, style: [] });
});

test('a language overrides the general concept at the same level', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.strictEqual(role('comment', 'python').color, '#0000FF');
    assert.strictEqual(role('comment').color, '#FF0000');
});

test('a nearer general concept wins over a farther language entry', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.deepStrictEqual(role('comment/doc', 'python'), { color: '#00FF00', style: ['bold'] });
});

test('a language can add a concept beneath a general one', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.deepStrictEqual(role('comment/extra', 'python'), { color: '#0000FF', style: ['italic'] });
    assert.throws(() => role('comment/extra'), /unknown concept/);
});

// Palette and errors
test('color names resolve to upper-case hex, including alpha', (t) =>
{
    const descriptor = loadDescriptor(folder(t, sample));
    assert.strictEqual(descriptor.color('red'), '#FF0000');
    assert.strictEqual(descriptor.editor.background, '#0000FF80');
    assert.throws(() => descriptor.color('mauve'), /unknown color name "mauve"/);
});

test('unknown languages and concepts are reported', (t) =>
{
    const { role } = loadDescriptor(folder(t, sample));
    assert.throws(() => role('comment', 'cobol'), /unknown language "cobol"/);
    assert.throws(() => role('nonsense'), /unknown concept "nonsense"/);
});

test('every problem in the files is reported at once', (t) =>
{
    const directory = folder(t, {
        colors: { palette: { red: '#ff0000', bad: 'orange' }, extra: {} },
        concepts: {
            editor: { background: 'missing-editor' },
            syntax: {
                comment: { color: 'missing-syntax', style: ['blink'] },
                keyword: { colour: 'red' },
                string: { style: 'bold' },
                number: 'red',
            },
        },
        languages: { python: { orphan: {} } },
    });
    assert.throws(
        () => loadDescriptor(directory),
        (error) =>
        {
            assert.ok(error instanceof DescriptorError);
            const expected = [
                /unknown section "extra"/,
                /bad: "orange" is not/,
                /editor background: unknown color name "missing-editor"/,
                /comment: unknown color name "missing-syntax"/,
                /unknown font style "blink"/,
                /unknown key "colour"/,
                /style must be a list/,
                /number: expected \{color, style\}/,
                /orphan: no general concept/,
            ];
            for (const pattern of expected) assert.match(error.message, pattern);
            assert.strictEqual(error.problems.length, expected.length);
            return true;
        },
    );
});

test('a file that is not valid YAML is reported by name', (t) =>
{
    const directory = folder(t, { colors: 'palette: [unclosed' });
    assert.throws(() => loadDescriptor(directory), (error) => error instanceof DescriptorError && /colors\.yaml/.test(error.message));
});
