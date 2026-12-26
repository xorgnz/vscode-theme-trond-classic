// jEdit install step: merges the built theme into each configured jEdit settings file.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { apply } = require('./apply-jedit');

const name = 'jedit';
const BUILT = 'themes/jedit/trond-classic.props';

// Merges into one configured settings file and describes what happened.
function install(content, { properties })
{
    if (!properties) throw new Error('each jedit entry needs a "properties" path');
    const file = properties.startsWith('~/') ? path.join(os.homedir(), properties.slice(2)) : properties;
    const { changed, added, backup } = apply(content, file);
    if (!backup) return `jEdit is already up to date: ${file}`;

    // A jEdit that is still running, even with no window, never picks up the change.
    return [
        `Merged into ${file}: ${changed} changed, ${added} added. Backup: ${backup}`,
        'Warning: if jEdit is running, even in the background, exit it fully (File > Exit) and start it again.',
    ].join('\n');
}

// `entries` is the "jedit" list from the local config file. Every entry is tried.
function deploy(entries, root)
{
    if (!Array.isArray(entries) || !entries.length) throw new Error('"jedit" must be a list with at least one entry');
    const content = fs.readFileSync(path.join(root, BUILT), 'utf8');
    const failures = [];
    for (const entry of entries)
    {
        try
        {
            console.log(install(content, entry));
        }
        catch (error)
        {
            failures.push(error.message);
        }
    }
    if (failures.length) throw new Error(failures.join('\n'));
}

module.exports = { name, deploy };
