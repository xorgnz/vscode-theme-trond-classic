// JetBrains install step: copies the built scheme into the colors folder of each configured
// IDE, and puts the built stylesheet into its Markdown preview settings. The IDE lists the scheme
// from its next start; choosing it there is left to the user.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { DOMParser, XMLSerializer } = require('@xmldom/xmldom');

const name = 'jetbrains';
const BUILT = 'themes/jetbrains/Trond Classic.icls';
const BUILT_PREVIEW = 'themes/jetbrains/markdown-preview.css';

// Child elements with this tag and name
const named = (parent, tag, value) => Array.from(parent.childNodes)
    .find((node) => node.nodeType === 1 && node.tagName === tag && node.getAttribute('name') === value);

// Finds a named child, or appends it on its own line
function ensure(parent, tag, value, depth)
{
    const found = named(parent, tag, value);
    if (found) return found;
    const document = parent.ownerDocument;
    const element = document.createElement(tag);
    element.setAttribute('name', value);
    if (parent.lastChild?.nodeType === 3) parent.removeChild(parent.lastChild);
    parent.appendChild(document.createTextNode(`\n${'  '.repeat(depth)}`));
    parent.appendChild(element);
    parent.appendChild(document.createTextNode(`\n${'  '.repeat(depth - 1)}`));
    return element;
}

// Sets the custom preview CSS, leaving the other settings in the file as they are
function installPreview(css, folder)
{
    const options = path.join(folder, 'options');
    const file = path.join(options, 'markdown.xml');
    const exists = fs.existsSync(file);
    const before = exists ? fs.readFileSync(file, 'utf8') : '<application>\n</application>';
    const document = new DOMParser().parseFromString(before, 'text/xml');
    const component = ensure(document.documentElement, 'component', 'MarkdownSettings', 1);
    const text = ensure(component, 'option', 'customStylesheetText', 2);
    const use = ensure(component, 'option', 'useCustomStylesheetText', 2);
    if (text.getAttribute('value') === css && use.getAttribute('value') === 'true') return `Preview CSS is already up to date: ${file}`;
    text.setAttribute('value', css);
    use.setAttribute('value', 'true');

    // Only the first backup is kept: it holds the settings from before the theme touched them.
    const backup = `${file}.bak`;
    if (exists && !fs.existsSync(backup)) fs.copyFileSync(file, backup);
    fs.mkdirSync(options, { recursive: true });
    fs.writeFileSync(file, new XMLSerializer().serializeToString(document));
    return exists ? `Set the preview CSS in ${file}. Original: ${backup}` : `Created ${file}`;
}

// Installs both into one IDE and describes what happened.
function install(built, css, { config })
{
    if (!config) throw new Error('each jetbrains entry needs a "config" path');
    const folder = config.startsWith('~/') ? path.join(os.homedir(), config.slice(2)) : config;

    // A wrong path or an old version number must not create a folder no IDE reads.
    if (!fs.existsSync(folder)) throw new Error(`JetBrains config folder not found: ${folder}`);
    const colors = path.join(folder, 'colors');
    const file = path.join(colors, path.basename(BUILT));

    // Leave an identical copy alone, and back up one that differs, such as after edits in the IDE.
    // The backup must not end in ".icls", or the IDE would list it as a scheme.
    const content = fs.readFileSync(built);
    const exists = fs.existsSync(file);
    let scheme = `The scheme is already up to date: ${file}`;
    if (!exists || !fs.readFileSync(file).equals(content))
    {
        const backup = `${file}.bak`;
        if (exists) fs.copyFileSync(file, backup);
        fs.mkdirSync(colors, { recursive: true });
        fs.writeFileSync(file, content);
        scheme = exists ? `Replaced ${file}. Backup: ${backup}` : `Copied to ${file}`;
    }
    return `${scheme}\n${installPreview(css, folder)}`;
}

// `entries` is the "jetbrains" list from the local config file. Every entry is tried.
function deploy(entries, root)
{
    if (!Array.isArray(entries) || !entries.length) throw new Error('"jetbrains" must be a list with at least one entry');
    const built = path.join(root, BUILT);
    const css = fs.readFileSync(path.join(root, BUILT_PREVIEW), 'utf8');
    const failures = [];
    for (const entry of entries)
    {
        try
        {
            console.log(install(built, css, entry));
        }
        catch (error)
        {
            failures.push(error.message);
        }
    }
    if (failures.length) throw new Error(failures.join('\n'));
    console.log('An IDE that was open during this must be closed and deployed to again: it rewrites its settings on exit.');
}

module.exports = { name, deploy };
