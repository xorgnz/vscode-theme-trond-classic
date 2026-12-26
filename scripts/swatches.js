// Writes a color swatch page for the descriptor's palette and opens it.
// Usage: npm run swatches [-- --no-open]
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { loadDescriptor, readYaml } = require('./lib/descriptor');

// Where the descriptor is read and the page written
const root = path.join(__dirname, '..');
const input = path.join(root, 'descriptor');
const output = path.join(root, 'build', 'swatches.html');

// family/lightness[-fade]; grays (hex names) don't match.
const LADDER = /\/(darkest|darker|dark|base|light|lighter|lightest)(-faded|-grey)?$/;

// Alpha variants of a color are left off the page.
const TRANSLUCENT = /-a\d+$/;

// Escapes text placed in the page
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Which roles refer to each palette name.
function usage(descriptor)
{
    const used = new Map();
    const add = (name, role) =>
    {
        used.set(name, [...(used.get(name) || []), role]);
    };
    for (const [role, name] of Object.entries(descriptor.editor || {})) add(name, `editor ${role}`);

    // Editor files may also color things by name; count those so they don't look unused.
    for (const [editor, { colors = {} }] of Object.entries(descriptor.editors))
    {
        const counts = {};
        for (const name of Object.values(colors)) counts[name] = (counts[name] || 0) + 1;
        for (const [name, count] of Object.entries(counts)) add(name, `${editor} only (${count})`);
    }
    return used;
}

// Concepts that could be mistaken for each other: the same color, whatever the style, and
// able to appear in the same file. Roles that only inherit, and semantic kinds that point at a
// role, are the same concept on purpose and are not listed.
function sharedColors(descriptor)
{
    // A background tells concepts apart too.
    const look = ({ color, background }) => (background ? `${color} on ${background}` : color);

    // List every concept that sets something of its own
    const { syntax, languages } = descriptor.source;
    const concepts = [];
    const add = (scope, name, key) => concepts.push({ scope, name, key });
    for (const [role, own] of Object.entries(syntax))
    {
        if (Object.keys(own).length) add('', role, look(descriptor.role(role)));
    }
    for (const [language, roles] of Object.entries(languages))
    {
        for (const [role, own] of Object.entries(roles))
        {
            if (Object.keys(own).length) add(language, `${language} ${role}`, look(descriptor.role(role, language)));
        }
    }

    // Keep the groups whose members can meet in one file
    const groups = new Map();
    for (const concept of concepts) groups.set(concept.key, [...(groups.get(concept.key) || []), concept]);
    return [...groups]
        .filter(([, group]) => group.some((a, i) => group.slice(i + 1).some((b) => !a.scope || !b.scope || a.scope === b.scope)))
        .map(([key, group]) => [key, group.map((c) => c.name)]);
}

// Builds the whole page as text
function render(descriptor, shared)
{
    // Group the palette by color family
    const used = usage(descriptor);
    const families = new Map();
    for (const [name, hex] of Object.entries(descriptor.palette))
    {
        if (TRANSLUCENT.test(name)) continue;
        const family = name.split('/')[0];
        if (!families.has(family)) families.set(family, []);
        families.get(family).push([name, hex]);
    }

    // One color: sample, name, value and uses
    const card = ([name, hex]) =>
    {
        const roles = used.get(name) || [];
        return `<div class="card">
  <div class="chip"><div style="background:${esc(hex)}"></div></div>
  <div class="sample" style="color:${esc(hex)}">Sample text 0O1l {}()</div>
  <b>${esc(name)}</b>
  <code>${esc(hex)}</code>
  <ul>${roles.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
</div>`;
    };

    // Lays a family out from its names, family/lightness[-fade]: one row per fade, one
    // column per lightness, both in palette order. Other names are listed below the table.
    const grid = (colors) =>
    {
        const cells = new Map();
        const columns = new Set();
        const rows = new Set();
        const others = [];
        for (const entry of colors)
        {
            const match = entry[0].match(LADDER);
            if (!match)
            {
                others.push(entry);
                continue;
            }
            const [, column, fade = ''] = match;
            columns.add(column);
            rows.add(fade);
            cells.set(`${column} ${fade}`, entry);
        }
        const row = (cards) => (cards.length ? `<div class="row">\n${cards.map(card).join('\n')}\n</div>` : '');
        if (!cells.size) return row(others);

        const head = [...columns].map((c) => `<th>${esc(c)}</th>`).join('');
        const body = [...rows].map((fade) =>
        {
            const tds = [...columns].map((c) =>
            {
                const entry = cells.get(`${c} ${fade}`);
                return `<td>${entry ? card(entry) : ''}</td>`;
            });
            return `<tr><th>${esc(fade || 'full')}</th>${tds.join('')}</tr>`;
        }).join('\n');
        return `<table>\n<tr><th></th>${head}</tr>\n${body}\n</table>\n${row(others)}`;
    };

    // The page itself
    const section = ([family, colors]) => `<h2>${esc(family)}</h2>\n${grid(colors)}`;

    const title = `${descriptor.meta.name} palette`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<style>
  body { background: #000; color: #c8c8c8; font: 13px system-ui, sans-serif; margin: 24px; }
  h2 { font-size: 15px; margin: 24px 0 8px; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; }
  .card { width: 176px; border: 1px solid #2a2a2a; padding: 8px; display: flex; flex-direction: column; gap: 3px; }
  .chip { height: 56px; background: repeating-conic-gradient(#444 0 25%, #222 0 50%) 0 0 / 16px 16px; }
  .chip div { height: 100%; }
  .sample, code { font-family: ui-monospace, Consolas, monospace; }
  ul { margin: 4px 0 0; padding: 0; list-style: none; color: #909090; font-size: 11px; }
  .shared { font-size: 13px; line-height: 1.6; }
  table { border-collapse: separate; border-spacing: 6px; table-layout: fixed; width: 100%; min-width: 1000px; }
  th { font-weight: normal; color: #909090; text-align: left; }
  th:first-child { width: 64px; }
  td { vertical-align: top; }
  td .card { width: auto; margin-bottom: 6px; overflow-wrap: anywhere; }
</style>
</head>
<body>
<h1>${esc(title)}</h1>
<h2>Shared colors</h2>
<ul class="shared">${shared.map(([key, names]) => `<li><span style="color:${esc(key)}">${esc(key)}</span> ${esc(names.join(', '))}</li>`).join('') || '<li>none</li>'}</ul>
<p>Rows are fade levels, columns are lightness.</p>
${[...families].map(section).join('\n')}
</body>
</html>
`;
}

// Opens the page with the system's browser, if it can
function open(file)
{
    let command = 'xdg-open';
    let args = [file];
    if (process.env.WSL_DISTRO_NAME)
    {
        command = 'explorer.exe';
        args = [execFileSync('wslpath', ['-w', file], { encoding: 'utf8' }).trim()];
    }
    else if (process.platform === 'darwin')
    {
        command = 'open';
    }
    else if (process.platform === 'win32')
    {
        command = 'explorer.exe';
    }
    const child = spawn(command, args, { detached: true, stdio: 'ignore' });
    child.on('error', () => console.log('Could not open a browser; open the file by hand.'));
    child.unref();
}

// Load the descriptor
fs.mkdirSync(path.dirname(output), { recursive: true });
const descriptor = loadDescriptor(input);

// Each editor-<name>.yaml in the descriptor folder.
const editors = Object.fromEntries(
    fs.readdirSync(input)
        .filter((file) => /^editor-.+\.yaml$/.test(file))
        .map((file) => [file.slice('editor-'.length, -'.yaml'.length), readYaml(path.join(input, file))]),
);

// Write the page, report shared colors and open it
const view = { meta: descriptor.meta, ...descriptor.source, editors };
fs.writeFileSync(output, render(view, sharedColors(descriptor)));
for (const [key, names] of sharedColors(descriptor)) console.log(`Shared color ${key}: ${names.join(', ')}`);
console.log(`Wrote ${path.relative(root, output)}`);
if (!process.argv.includes('--no-open')) open(output);
