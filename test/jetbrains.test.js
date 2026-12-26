// The JetBrains target: the overlay on the base scheme, what is removed from it, mapping mistakes and deploy.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const YAML = require('yaml');
const { DOMParser } = require('@xmldom/xmldom');
const { loadDescriptor } = require('../scripts/lib/descriptor');
const jetbrains = require('../scripts/generate-jetbrains');
const deploy = require('../scripts/deploy-jetbrains');

const root = path.join(__dirname, '..');

// A temporary folder that is removed after the test.
function temporary(t)
{
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jetbrains-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    return directory;
}

// Runs the generator on a small descriptor with this JetBrains mapping, and returns the scheme.
function generate(t, mapping)
{
    // Concepts that define bold, italic and backgrounds, to show what reaches the scheme
    const directory = temporary(t);
    const write = (name, value) => fs.writeFileSync(path.join(directory, name), YAML.stringify(value));
    write('colors.yaml', { palette: { red: '#FF0000', green: '#00FF00', blue: '#0000FF', glass: '#0000FF80' } });
    write('concepts.yaml', {
        meta: { name: 'Test' },
        editor: { background: 'blue', caret: 'red', veil: 'glass' },
        syntax: {
            comment: { color: 'red', style: ['bold', 'italic'] },
            keyword: { color: 'green' },
            error: { color: 'green', background: 'red' },
        },
    });
    write('concepts-python.yaml', { keyword: { color: 'blue' } });
    write('editor-jetbrains.yaml', {
        editor: {},
        'editor-attributes': {},
        syntax: {},
        languages: {},
        code: [],
        known: [],
        colors: {},
        ...mapping,
    });

    const [file] = jetbrains.generate(loadDescriptor(directory));
    return file.content;
}

// Child elements, skipping the whitespace between them
const children = (element) => Array.from(element.childNodes).filter((node) => node.nodeType === 1);

// Reads a scheme into its root element and, for each section, name -> option
function read(content)
{
    const problems = [];
    const parser = new DOMParser({ onError: (level, message) => problems.push(message) });
    const scheme = parser.parseFromString(content, 'text/xml').documentElement;
    assert.deepStrictEqual(problems, []);

    const section = (tag) => new Map(children(children(scheme).find((element) => element.tagName === tag))
        .map((option) => [option.getAttribute('name'), option]));
    return { scheme, colors: section('colors'), attributes: section('attributes') };
}

// An attribute's settings, name -> value
const settings = (option) => Object.fromEntries(children(option)
    .flatMap(children)
    .map((setting) => [setting.getAttribute('name'), setting.getAttribute('value')]));

// An element as text, ignoring indentation, for comparing with the base
const text = (element) => element.toString().replace(/>\s+</g, '><');

const base = read(fs.readFileSync(path.join(root, 'scripts', 'assets', 'jetbrains', 'base.icls'), 'utf8'));

const MAPPING = {
    editor: { background: ['GUTTER_BACKGROUND'] },
    'editor-attributes': { TEXT: { background: 'background' } },
    syntax: { keyword: ['DEFAULT_KEYWORD'], comment: ['DEFAULT_LINE_COMMENT'], error: ['BAD_CHARACTER'] },
    languages: { python: { keyword: ['PY.KEYWORD'] } },
    code: ['DEFAULT_', 'JS.', 'MARKDOWN_'],
    known: ['PY.KEYWORD'],
};
const MAPPED = ['TEXT', 'DEFAULT_KEYWORD', 'DEFAULT_LINE_COMMENT', 'BAD_CHARACTER', 'PY.KEYWORD'];
const isCode = (name) => MAPPING.code.some((prefix) => name.startsWith(prefix));

test('the scheme is named after the theme and has no parent', (t) =>
{
    const { scheme } = read(generate(t, MAPPING));
    assert.strictEqual(scheme.getAttribute('name'), 'Test');
    assert.strictEqual(scheme.hasAttribute('parent_scheme'), false);
});

test('descriptor values overlay the base', (t) =>
{
    const { colors, attributes } = read(generate(t, MAPPING));
    assert.strictEqual(colors.get('GUTTER_BACKGROUND').getAttribute('value'), '0000ff');
    assert.deepStrictEqual(settings(attributes.get('TEXT')), { BACKGROUND: '0000ff' });
    assert.deepStrictEqual(settings(attributes.get('DEFAULT_KEYWORD')), { FOREGROUND: '00ff00' });

    // A language's own color, on an attribute the base does not list
    assert.strictEqual(base.attributes.has('PY.KEYWORD'), false);
    assert.deepStrictEqual(settings(attributes.get('PY.KEYWORD')), { FOREGROUND: '0000ff' });

    // Effects the descriptor does not define stay
    assert.deepStrictEqual(settings(attributes.get('BAD_CHARACTER')), { EFFECT_TYPE: '2', FOREGROUND: '00ff00', BACKGROUND: 'ff0000' });
});

test('unmapped code attributes keep no text color or font style', (t) =>
{
    const { attributes } = read(generate(t, MAPPING));
    const unmapped = [...base.attributes.keys()].filter((name) => isCode(name) && !MAPPED.includes(name));
    const colored = unmapped.filter((name) => 'FOREGROUND' in settings(base.attributes.get(name)));
    assert.ok(colored.length > 0);
    for (const name of unmapped)
    {
        if (!attributes.has(name)) continue;
        const left = settings(attributes.get(name));
        assert.ok(!('FOREGROUND' in left) && !('FONT_TYPE' in left), name);
    }

    // One with nothing left to show is gone, so that it falls back
    assert.strictEqual(attributes.has('DEFAULT_STRING'), false);

    // One with a background keeps it
    assert.deepStrictEqual(settings(attributes.get('MARKDOWN_HEADER')), { BACKGROUND: '3c3f41' });
});

test('everything else in the base is unchanged', (t) =>
{
    const output = read(generate(t, MAPPING));
    for (const [name, option] of base.colors)
    {
        if (name !== 'GUTTER_BACKGROUND') assert.strictEqual(text(output.colors.get(name)), text(option), name);
    }
    for (const [name, option] of base.attributes)
    {
        if (MAPPED.includes(name) || isCode(name)) continue;
        assert.ok(output.attributes.has(name), name);
        assert.strictEqual(text(output.attributes.get(name)), text(option), name);
    }
});

test('bold and italic are never written', (t) =>
{
    // MARKDOWN_BOLD is bold in the base, and the comment concept is bold and italic.
    assert.strictEqual(settings(base.attributes.get('MARKDOWN_BOLD')).FONT_TYPE, '1');
    const { attributes } = read(generate(t, { ...MAPPING, syntax: { comment: ['DEFAULT_LINE_COMMENT', 'MARKDOWN_BOLD'] } }));
    assert.deepStrictEqual(settings(attributes.get('DEFAULT_LINE_COMMENT')), { FOREGROUND: 'ff0000' });
    assert.deepStrictEqual(settings(attributes.get('MARKDOWN_BOLD')), { FOREGROUND: 'ff0000' });
});

test('the editor file\'s own colors win over mapped values', (t) =>
{
    const mapping = { editor: { caret: ['CARET_COLOR'] } };
    const caret = (extra) => read(generate(t, { ...mapping, ...extra })).colors.get('CARET_COLOR').getAttribute('value');
    assert.strictEqual(caret({}), 'ff0000');
    assert.strictEqual(caret({ colors: { CARET_COLOR: 'green' } }), '00ff00');
});

test('mapping mistakes are reported', (t) =>
{
    const fails = (mapping, message) => assert.throws(() => generate(t, mapping), message);
    fails({ syntax: { nonsense: ['DEFAULT_KEYWORD'] } }, /unknown concept "nonsense"/);
    fails({ languages: { cobol: { keyword: ['DEFAULT_KEYWORD'] } } }, /unknown language "cobol"/);
    fails({ editor: { nonsense: ['CARET_COLOR'] } }, /unknown editor concept "nonsense"/);
    fails({ 'editor-attributes': { TEXT: { foreground: 'nonsense' } } }, /unknown editor concept "nonsense"/);
    fails({ syntax: { keyword: ['NONSENSE'] } }, /unknown attribute "NONSENSE"/);
    fails({ editor: { caret: ['NONSENSE'] } }, /unknown color "NONSENSE"/);
    fails({ colors: { CARET_COLOR: 'nonsense' } }, /unknown color name "nonsense"/);
    fails({ editor: { veil: ['CARET_COLOR'] } }, /has alpha/);
});

// The real theme, as the snapshot: a change to it shows up as a change to the committed file.
const real = jetbrains.generate(loadDescriptor(path.join(root, 'descriptor')))[0];

test('the committed scheme matches the descriptor (run "npm run build" if not)', () =>
{
    const committed = fs.readFileSync(path.join(root, real.path), 'utf8');
    assert.strictEqual(committed.replace(/\r\n/g, '\n'), real.content);
});

// Stand-ins for IDE config folders, and where the scheme lands in one
function ides(t, count)
{
    // Silence the progress messages.
    t.mock.method(console, 'log', () => { });
    return Array.from({ length: count }, () => temporary(t));
}

const installed = (config) => path.join(config, 'colors', 'Trond Classic.icls');
const contents = (file) => fs.readFileSync(file, 'utf8');
const built = contents(path.join(root, real.path));

test('deploy copies the scheme into every configured IDE', (t) =>
{
    const configs = ides(t, 2);
    deploy.deploy(configs.map((config) => ({ config })), root);
    for (const config of configs)
    {
        assert.strictEqual(contents(installed(config)), built);
        assert.deepStrictEqual(fs.readdirSync(path.join(config, 'colors')), ['Trond Classic.icls']);
    }
});

test('deploy backs up a scheme that differs, and leaves an identical one alone', (t) =>
{
    const [config] = ides(t, 1);
    const backup = `${installed(config)}.bak`;
    fs.mkdirSync(path.join(config, 'colors'));
    fs.writeFileSync(installed(config), 'edited in the IDE');

    deploy.deploy([{ config }], root);
    assert.strictEqual(contents(installed(config)), built);
    assert.strictEqual(contents(backup), 'edited in the IDE');

    // A second deploy changes nothing, so the backup survives.
    deploy.deploy([{ config }], root);
    assert.strictEqual(contents(backup), 'edited in the IDE');
});

test('deploy reports bad entries and still tries the rest', (t) =>
{
    const [config] = ides(t, 1);
    const missing = path.join(config, 'NoSuchIde');
    assert.throws(() => deploy.deploy([{}, { config: missing }, { config }], root), /needs a "config" path\n.*not found.*NoSuchIde/);
    assert.strictEqual(fs.existsSync(missing), false);
    assert.strictEqual(contents(installed(config)), built);
    assert.throws(() => deploy.deploy([], root), /at least one entry/);
});
