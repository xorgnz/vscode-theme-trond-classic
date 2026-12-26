// VS Code install step: packages the built theme and installs it with each configured VS
// Code command line. A copied folder is ignored by VS Code, so the command line is used.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');
const { writeVsix } = require('./lib/vsix');

const name = 'vscode';

// Config paths may start with "~/"
const expandHome = (file) => (file.startsWith('~/') ? path.join(os.homedir(), file.slice(2)) : file);

// A "*" stands for one folder, such as the version folder of the WSL server. The most
// recently changed match wins.
function findCli(pattern)
{
    const parts = expandHome(pattern).split('*');
    if (parts.length > 2) throw new Error(`only one "*" is allowed: ${pattern}`);
    let matches = [parts.join('')];
    if (parts.length === 2)
    {
        const [before, after] = parts;
        matches = fs.existsSync(before) ? fs.readdirSync(before).map((entry) => before + entry + after) : [];
    }
    const found = matches.filter((file) => fs.existsSync(file));
    if (!found.length) throw new Error(`VS Code command line not found: ${pattern}`);
    return found.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}

// WSL path -> Windows path
const windowsPath = (file) => execFileSync('wslpath', ['-w', file], { encoding: 'utf8' }).trim();

// Windows programs may refuse files inside WSL's own file system (\\wsl.localhost\...), and
// cmd.exe cannot start there, so the package is handed over from the Windows temp folder.
function windowsCopy(file)
{
    const temp = execFileSync('cmd.exe', ['/d', '/c', 'echo %TEMP%'], { cwd: '/mnt/c', encoding: 'utf8' }).trim();
    const folder = execFileSync('wslpath', ['-u', temp], { encoding: 'utf8' }).trim();
    const copy = path.join(folder, path.basename(file));
    fs.copyFileSync(file, copy);
    return copy;
}

// Installs the package with one configured command line
function install(vsix, { cli, extensionsDir })
{
    if (!cli) throw new Error('each vscode entry needs a "cli"');
    const command = findCli(cli);

    // A Windows VS Code is run through cmd.exe and needs Windows paths.
    const windows = /\.(cmd|bat)$/i.test(command);
    const toNative = windows ? windowsPath : (file) => file;
    const args = ['--install-extension', toNative(windows ? windowsCopy(vsix) : vsix), '--force'];
    if (extensionsDir) args.push('--extensions-dir', toNative(expandHome(extensionsDir)));

    // Run the command line and capture what it says
    const [program, programArgs] = windows ? ['cmd.exe', ['/d', '/c', 'call', windowsPath(command), ...args]] : [command, args];
    const result = spawnSync(program, programArgs, { cwd: windows ? '/mnt/c' : undefined, encoding: 'utf8' });
    const output = `${result.stdout || ''}${result.stderr || ''}`.trim();
    if (result.error) throw result.error;

    // The command line can report a failure and still exit 0.
    if (result.status !== 0 || !/successfully installed/i.test(output))
    {
        throw new Error(`install with ${command} failed:\n${output}`);
    }
    return command;
}

// `entries` is the "vscode" list from the local config file. Every entry is tried.
function deploy(entries, root)
{
    if (!Array.isArray(entries) || !entries.length) throw new Error('"vscode" must be a list with at least one entry');

    // Package once, then install everywhere, collecting failures
    const vsix = writeVsix(root, path.join(root, 'build'));
    const failures = [];
    for (const entry of entries)
    {
        try
        {
            console.log(`Installed with ${install(vsix, entry)}`);
        }
        catch (error)
        {
            failures.push(error.message);
        }
    }
    if (failures.length) throw new Error(failures.join('\n'));
    console.log('Reload any open VS Code window to see the change.');
}

module.exports = { name, deploy };
