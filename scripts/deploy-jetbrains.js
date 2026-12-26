// JetBrains install step: copies the built scheme into the colors folder of each configured
// IDE. The IDE lists it from its next start; choosing it there is left to the user.
const fs = require('fs');
const os = require('os');
const path = require('path');

const name = 'jetbrains';
const BUILT = 'themes/jetbrains/Trond Classic.icls';

// Copies the scheme into one IDE and describes what happened.
function install(built, { config })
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
    if (exists && fs.readFileSync(file).equals(content)) return `JetBrains is already up to date: ${file}`;
    const backup = `${file}.bak`;
    if (exists) fs.copyFileSync(file, backup);

    fs.mkdirSync(colors, { recursive: true });
    fs.writeFileSync(file, content);
    return exists ? `Replaced ${file}. Backup: ${backup}` : `Copied to ${file}`;
}

// `entries` is the "jetbrains" list from the local config file. Every entry is tried.
function deploy(entries, root)
{
    if (!Array.isArray(entries) || !entries.length) throw new Error('"jetbrains" must be a list with at least one entry');
    const built = path.join(root, BUILT);
    const failures = [];
    for (const entry of entries)
    {
        try
        {
            console.log(install(built, entry));
        }
        catch (error)
        {
            failures.push(error.message);
        }
    }
    if (failures.length) throw new Error(failures.join('\n'));
    console.log('Restart any open JetBrains IDE to see the change.');
}

module.exports = { name, deploy };
