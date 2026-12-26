// Tokenizes short samples with VS Code's own grammars and theme engine, so a theme rule that
// loses to another scope is caught. Run from WSL: the tokenizer comes from the VS Code server
// and the grammars from Windows VS Code. VSCODE_SERVER and VSCODE_EXTENSIONS override where
// they are looked for, and the test is skipped if either is missing.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadDescriptor } = require('../scripts/lib/descriptor');

const root = path.join(__dirname, '..');

// Folder helpers for finding VS Code
const list = (folder) => (fs.existsSync(folder) ? fs.readdirSync(folder).map((name) => path.join(folder, name)) : []);
const newest = (folders) => folders.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const holding = (folders, parts) => folders.filter((folder) => parts.every((part) => fs.existsSync(path.join(folder, part))));

// The newest server that has the tokenizer.
function findServer()
{
    const candidates = process.env.VSCODE_SERVER ? [process.env.VSCODE_SERVER] : list(path.join(os.homedir(), '.vscode-server', 'bin'));
    return newest(holding(candidates, ['node_modules/vscode-textmate', 'node_modules/vscode-oniguruma']));
}

// The built-in extensions of Windows VS Code, installed for one user or for all. Some versions
// keep them one folder down, under a commit id.
function findExtensions()
{
    if (process.env.VSCODE_EXTENSIONS) return process.env.VSCODE_EXTENSIONS;
    const installs = [
        ...list('/mnt/c/Users').map((user) => path.join(user, 'AppData/Local/Programs/Microsoft VS Code')),
        '/mnt/c/Program Files/Microsoft VS Code',
    ].filter((folder) => fs.existsSync(folder));
    const candidates = installs.flatMap((folder) => [folder, ...list(folder)]).map((folder) => path.join(folder, 'resources/app/extensions'));
    return newest(holding(candidates, ['python/syntaxes']));
}

// VS Code's tokenizer, loaded with its grammars and our theme
async function loadRegistry(server, extensions, theme)
{
    const textmate = require(path.join(server, 'node_modules', 'vscode-textmate'));
    const onigurumaFolder = path.join(server, 'node_modules', 'vscode-oniguruma');
    const oniguruma = require(onigurumaFolder);
    await oniguruma.loadWASM(fs.readFileSync(path.join(onigurumaFolder, 'release', 'onig.wasm')));

    // Which file holds each language's grammar
    const grammars = {};
    for (const folder of list(extensions))
    {
        const manifest = path.join(folder, 'package.json');
        if (!fs.existsSync(manifest)) continue;
        for (const grammar of JSON.parse(fs.readFileSync(manifest, 'utf8')).contributes?.grammars ?? [])
        {
            grammars[grammar.scopeName] = path.join(folder, grammar.path);
        }
    }

    // Create the engine and give it the theme
    const registry = new textmate.Registry({
        onigLib: Promise.resolve({
            createOnigScanner: (sources) => new oniguruma.OnigScanner(sources),
            createOnigString: (text) => new oniguruma.OnigString(text),
        }),
        loadGrammar: async (scope) =>
            grammars[scope] ? textmate.parseRawGrammar(fs.readFileSync(grammars[scope], 'utf8'), grammars[scope]) : null,
    });
    const defaults = { settings: { foreground: theme.colors['editor.foreground'], background: theme.colors['editor.background'] } };
    registry.setTheme({ settings: [defaults, ...theme.tokenColors] });
    return registry;
}

// Every token as { line, text, color, style }.
function tokenize(registry, grammar, source)
{
    const colors = registry.getColorMap();
    let state = null;
    return source.split('\n').flatMap((line, number) =>
    {
        const { tokens, ruleStack } = grammar.tokenizeLine2(line, state);
        state = ruleStack;
        const found = [];
        for (let i = 0; i < tokens.length; i += 2)
        {
            const metadata = tokens[i + 1];
            const bits = (metadata >>> 11) & 0xf;
            found.push({
                line: number + 1,
                text: line.slice(tokens[i], tokens[i + 2] ?? line.length).trim(),
                color: colors[(metadata >>> 15) & 0x1ff].toUpperCase(),
                style: ['italic', 'bold', 'underline', 'strikethrough'].filter((_, bit) => bits & (1 << bit)),
            });
        }
        return found;
    });
}

// expect: [line, token text, concept]. A token is the first on that line with that text;
// the engine merges neighbors that look the same, so the text is matched as contained.
const SAMPLES = [
    {
        language: 'python',
        scope: 'source.python',
        source: ['def f():', '    """Docs."""', 'p = re.compile(r"[a-z]")', 's = "plain"  # note'],
        expect: [
            [1, 'def', 'keyword'],
            [2, '"""', 'string/doc'],
            [3, '"', 'string/regexp'],
            [4, '"', 'string/quote'],
            [4, 'plain', 'string'],
            [4, 'note', 'comment'],
        ],
    },
    {
        language: 'cpp',
        scope: 'source.cpp',
        source: ['/**', ' * @param a first', ' */', 'int a = 1;'],
        expect: [
            [2, '@param', 'comment/doc/tag'],
            [2, 'first', 'comment/doc'],
            [4, 'int', 'type/builtin'],
            [4, '1', 'number'],
        ],
    },
    {
        language: 'markdown',
        scope: 'text.html.markdown',
        source: ['## Title', '', 'a [label](https://example.com/inline) link', '', '[docs]: https://example.com/definition'],
        expect: [
            [1, 'Title', 'markup/heading/2'],
            [3, 'https://example.com/inline', 'markup/link'],
            [5, 'https://example.com/definition', 'markup/link/definition'],
        ],
    },
    {
        language: 'bash',
        scope: 'source.shell',
        source: ['if true; then echo "hi"; fi  # note'],
        expect: [
            [1, 'if', 'keyword'],
            [1, 'hi', 'string'],
            [1, 'note', 'comment'],
        ],
    },
    {
        language: 'yaml',
        scope: 'source.yaml',
        source: ['key: true  # note'],
        expect: [
            [1, 'key', 'variable/member/key'],
            [1, 'true', 'constant/builtin'],
            [1, 'note', 'comment'],
        ],
    },
];

// Skip where VS Code is not installed
const server = findServer();
const extensions = findExtensions();
const skip = (!server && 'no VS Code server found') || (!extensions && 'no Windows VS Code found');

// Compare every expected token with what VS Code would show
test('real grammars give each token its concept\'s look', { skip }, async (t) =>
{
    const descriptor = loadDescriptor(path.join(root, 'descriptor'));
    const theme = JSON.parse(fs.readFileSync(path.join(root, 'themes', 'trond-classic-color-theme.json'), 'utf8'));
    const registry = await loadRegistry(server, extensions, theme);

    for (const sample of SAMPLES)
    {
        await t.test(sample.language, async () =>
        {
            const grammar = await registry.loadGrammar(sample.scope);
            assert.ok(grammar, `no grammar for ${sample.scope}`);
            const tokens = tokenize(registry, grammar, sample.source.join('\n'));
            const problems = [];
            for (const [line, text, concept] of sample.expect)
            {
                const token = tokens.find((entry) => entry.line === line && entry.text.includes(text));
                const want = descriptor.role(concept, sample.language);
                const got = token && { color: token.color, style: token.style };
                const wanted = { color: want.color, style: ['italic', 'bold', 'underline', 'strikethrough'].filter((s) => want.style.includes(s)) };
                if (JSON.stringify(got) !== JSON.stringify(wanted))
                {
                    problems.push(`line ${line} "${text}" (${concept}): ${JSON.stringify(got)}, expected ${JSON.stringify(wanted)}`);
                }
            }
            assert.deepStrictEqual(problems, []);
        });
    }
});
