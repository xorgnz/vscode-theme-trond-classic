// The jEdit target: the generated snippet, the mapping rules, the merge into a settings file and deploy.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const YAML = require('yaml');
const { loadDescriptor } = require('../scripts/lib/descriptor');
const jedit = require('../scripts/generate-jedit');
const { apply } = require('../scripts/apply-jedit');
const deploy = require('../scripts/deploy-jedit');

const root = path.join(__dirname, '..');

// A temporary folder that is removed after the test.
function temporary(t)
{
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jedit-'));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    return directory;
}

// Runs the generator on a small descriptor with this jEdit mapping, and returns the snippet.
function generate(t, mapping)
{
    // Concepts that define bold, italic and backgrounds, to show what reaches jEdit
    const directory = temporary(t);
    const write = (name, value) => fs.writeFileSync(path.join(directory, name), YAML.stringify(value));
    write('colors.yaml', { palette: { red: '#ff0000', green: '#00ff00', glass: '#0000ff80' } });
    write('concepts.yaml', {
        meta: { name: 'Test' },
        editor: { background: 'glass' },
        syntax: {
            comment: { color: 'red', style: ['bold', 'italic'] },
            keyword: { color: 'green' },
            error: { color: 'green', background: 'red' },
            'error/nested': {},
            group: {},
        },
    });
    write('editor-jedit.yaml', { editor: {}, styles: {}, ...mapping });

    const [file] = jedit.generate(loadDescriptor(directory));
    return file.content;
}

test('the snippet puts alpha first, escapes as jEdit does, and adds backgrounds only where set', (t) =>
{
    const snippet = generate(t, {
        editor: { background: ['view.bgColor'] },
        styles: { comment1: ['comment'], invalid: ['error'], label: ['error/nested'] },
    });
    assert.strictEqual(snippet, [
        '# Test for jEdit. Generated from descriptor/; do not edit.',
        'view.bgColor=\\#800000ff',
        'view.style.comment1=color\\:\\#ffff0000',
        'view.style.invalid=color\\:\\#ff00ff00 bgColor\\:\\#ffff0000',
        'view.style.label=color\\:\\#ff00ff00 bgColor\\:\\#ffff0000',
        '',
    ].join('\n'));
});

test('bold and italic are never written', (t) =>
{
    assert.doesNotMatch(generate(t, { styles: { comment1: ['comment'] } }), /style\\:|bold|italic/);
});

test('the first concept listed for a style wins', (t) =>
{
    assert.match(generate(t, { styles: { keyword1: ['keyword', 'comment'] } }), /keyword1=color\\:\\#ff00ff00\n/);
    assert.match(generate(t, { styles: { keyword1: ['comment', 'keyword'] } }), /keyword1=color\\:\\#ffff0000\n/);
});

test('mapping mistakes are reported', (t) =>
{
    assert.throws(() => generate(t, { editor: { nonsense: ['view.bgColor'] } }), /unknown editor concept "nonsense"/);
    assert.throws(() => generate(t, { styles: { digit: [] } }), /style "digit" has no concept/);
    assert.throws(() => generate(t, { styles: { digit: ['group'] } }), /concept "group" has no color/);
    assert.throws(() => generate(t, { styles: { digit: ['keyword', 'nonsense'] } }), /unknown concept "nonsense"/);
});

// The real theme, as the snapshot: a change to it shows up as a change to the committed file.
const real = jedit.generate(loadDescriptor(path.join(root, 'descriptor')))[0];

test('the committed snippet matches the descriptor (run "npm run build" if not)', () =>
{
    const committed = fs.readFileSync(path.join(root, real.path), 'utf8');
    assert.strictEqual(committed.replace(/\r\n/g, '\n'), real.content);
});

test('the real snippet sets all 22 styles, none bold or italic', () =>
{
    const styles = real.content.split('\n').filter((line) => line.startsWith('view.style.'));
    assert.strictEqual(styles.length, 22);
    for (const line of styles) assert.doesNotMatch(line, / style\\:/);
});

const SNIPPET = '# header\nview.bgColor=NEW\nview.style.digit=NEW\nview.added=NEW\n';

// Writes a settings file to merge into and returns its path.
function settings(t, text)
{
    const file = path.join(temporary(t), 'properties');
    fs.writeFileSync(file, text, 'latin1');
    return file;
}

const contents = (file) => fs.readFileSync(file, 'latin1');

test('a merge changes only the theme\'s keys, keeping order, line endings and bytes', (t) =>
{
    // Comments, a similar key, a continued line and a non-ASCII byte all have to survive.
    const before = [
        '#jEdit properties',
        'view.style.digit=OLD style\\:b',
        'view.bgColorX=keep',
        'note=first \\',
        'view.bgColor=part of note',
        'name=caf\xe9',
        'view.bgColor = OLD',
        '',
    ].join('\r\n');
    const file = settings(t, before);
    const result = apply(SNIPPET, file);

    assert.strictEqual(contents(file), [
        '#jEdit properties',
        'view.style.digit=NEW',
        'view.bgColorX=keep',
        'note=first \\',
        'view.bgColor=part of note',
        'name=caf\xe9',
        'view.bgColor=NEW',
        'view.added=NEW',
        '',
    ].join('\r\n'));
    assert.deepStrictEqual(result, { changed: 2, added: 1, backup: `${file}.bak` });
    assert.strictEqual(contents(result.backup), before);
});

test('missing keys are appended after a file with no final newline', (t) =>
{
    const file = settings(t, 'other=1');
    apply(SNIPPET, file);
    assert.strictEqual(contents(file), 'other=1\nview.bgColor=NEW\nview.style.digit=NEW\nview.added=NEW\n');
});

test('a second merge changes nothing and keeps the first backup', (t) =>
{
    const file = settings(t, 'view.bgColor=OLD\n');
    apply(SNIPPET, file);
    assert.deepStrictEqual(apply(SNIPPET, file), { changed: 0, added: 0 });
    assert.strictEqual(contents(`${file}.bak`), 'view.bgColor=OLD\n');
});

test('nothing is written when the backup fails', (t) =>
{
    const file = settings(t, 'view.bgColor=OLD\n');
    fs.mkdirSync(`${file}.bak`);
    assert.throws(() => apply(SNIPPET, file));
    assert.strictEqual(contents(file), 'view.bgColor=OLD\n');
});

test('a missing settings file is reported, not created', (t) =>
{
    const file = path.join(temporary(t), 'absent');
    assert.throws(() => apply(SNIPPET, file), /not found/);
    assert.ok(!fs.existsSync(file));
});

test('deploy merges the built snippet into every configured settings file', (t) =>
{
    // Silence the progress messages.
    t.mock.method(console, 'log', () => { });
    const files = [settings(t, 'other=1\n'), settings(t, 'other=2\n')];
    deploy.deploy(files.map((properties) => ({ properties })), root);
    for (const file of files) assert.match(contents(file), /^other=\d\n[\s\S]*^view\.style\.comment1=/m);
});

test('deploy reports bad entries and still tries the rest', (t) =>
{
    t.mock.method(console, 'log', () => { });
    const file = settings(t, 'other=1\n');
    assert.throws(() => deploy.deploy([{}, { properties: file }], root), /needs a "properties" path/);
    assert.match(contents(file), /^view\.bgColor=/m);
    assert.throws(() => deploy.deploy([], root), /at least one entry/);
});
