// Build entry point: loads the descriptor once, runs the requested targets and writes
// the files they return.
// Usage: npm run build [-- <target>|all] [--descriptor <folder>] [--out <file>]
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { loadDescriptor } = require('./lib/descriptor');

// Add a target by writing its module and listing it here.
const TARGETS = [require('./generate-vscode'), require('./generate-jedit'), require('./generate-jetbrains')];

// Paths and names used in messages
const root = path.join(__dirname, '..');
const names = [...TARGETS.map((target) => target.name), 'all'].join(', ');

function build(argv)
{
    // Read the command line and pick the targets
    const { values, positionals } = parseArgs({
        args: argv,
        options: { descriptor: { type: 'string' }, out: { type: 'string' } },
        allowPositionals: true,
    });
    if (positionals.length > 1) throw new Error(`expected one target, got: ${positionals.join(' ')}`);
    const [requested = 'all'] = positionals;
    const targets = requested === 'all' ? TARGETS : TARGETS.filter((target) => target.name === requested);
    if (!targets.length) throw new Error(`unknown target "${requested}" (expected ${names})`);

    // Paths given on the command line are relative to where the command was run.
    const from = process.env.INIT_CWD || process.cwd();
    const descriptor = loadDescriptor(values.descriptor ? path.resolve(from, values.descriptor) : path.join(root, 'descriptor'));

    // Generate everything before writing anything, so a failure leaves no partial build.
    const files = targets.flatMap((target) => target.generate(descriptor));
    if (values.out && files.length !== 1) throw new Error('--out needs a target that writes one file');

    // Write the results
    for (const file of files)
    {
        const destination = values.out ? path.resolve(from, values.out) : path.join(root, file.path);
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.writeFileSync(destination, file.content);
        console.log(`Wrote ${path.relative(root, destination)}`);
    }
}

// Report failures without a stack trace
try
{
    build(process.argv.slice(2));
}
catch (error)
{
    console.error(error.message);
    process.exitCode = 1;
}
