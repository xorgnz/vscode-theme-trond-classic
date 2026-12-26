// Installs built themes into the editors on this machine, as listed in deploy.local.json.
// Usage: npm run deploy [-- <editor>|all]
const fs = require('fs');
const path = require('path');

// Add an editor by writing its module and listing it here.
const EDITORS = [require('./deploy-vscode')];

// The untracked config for this machine, and its template
const root = path.join(__dirname, '..');
const CONFIG = 'deploy.local.json';
const EXAMPLE = 'deploy.local.example.json';

function main(argv)
{
    // Check the requested editor
    const [requested = 'all', ...rest] = argv;
    if (rest.length) throw new Error(`expected one editor, got: ${argv.join(' ')}`);
    const names = [...EDITORS.map((editor) => editor.name), 'all'];
    if (!names.includes(requested)) throw new Error(`unknown editor "${requested}" (expected ${names.join(', ')})`);

    // Read this machine's config
    const file = path.join(root, CONFIG);
    if (!fs.existsSync(file)) throw new Error(`${CONFIG} not found: copy ${EXAMPLE} to ${CONFIG} and edit its paths`);
    const config = JSON.parse(fs.readFileSync(file, 'utf8'));

    // With "all", only the editors this machine's config lists are installed.
    const editors = EDITORS.filter((editor) => (requested === 'all' ? editor.name in config : editor.name === requested));
    if (!editors.length) throw new Error(`${CONFIG} lists no supported editor`);
    for (const editor of editors) editor.deploy(config[editor.name], root);
    console.log('Reload any open VS Code window to see the change.');
}

// Report failures without a stack trace
try
{
    main(process.argv.slice(2));
}
catch (error)
{
    console.error(error.message);
    process.exitCode = 1;
}
