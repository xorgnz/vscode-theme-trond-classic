// jEdit target: turns the descriptor into jEdit properties. Returns file content; it writes
// nothing and reads no arguments. Everything jEdit specific comes from editor-jedit.yaml.
const path = require('path');
const { readYaml } = require('./lib/descriptor');

// Target name and output file
const name = 'jedit';
const OUTPUT = 'themes/jedit/trond-classic.props';

// "#RRGGBB[AA]" -> "#aarrggbb": jEdit puts alpha first.
function argb(hex)
{
    const digits = hex.slice(1).toLowerCase();
    return `#${digits.slice(6) || 'ff'}${digits.slice(0, 6)}`;
}

// The form jEdit itself saves: "#" and ":" escaped with a backslash.
const line = (key, value) => `${key}=${value.replace(/[#:]/g, '\\$&')}`;

// A style is its text color and, for the few concepts that have one, a background. It never
// sets bold or italic, whatever the concept says.
function styleValue(descriptor, style, concepts)
{
    if (!Array.isArray(concepts) || !concepts.length) throw new Error(`editor-jedit.yaml: style "${style}" has no concept`);

    // The first concept wins. The others must still exist.
    const [winner] = concepts.map((concept) => descriptor.role(concept));
    if (!winner.color) throw new Error(`editor-jedit.yaml: style "${style}": concept "${concepts[0]}" has no color`);
    const parts = [`color:${argb(winner.color)}`];
    if (winner.background) parts.push(`bgColor:${argb(winner.background)}`);
    return parts.join(' ');
}

// Returns the files to write, as paths relative to the repo root.
function generate(descriptor)
{
    const editor = readYaml(path.join(descriptor.directory, 'editor-jedit.yaml'));

    // Text area and gutter colors
    const lines = [`# ${descriptor.meta.name} for jEdit. Generated from descriptor/; do not edit.`];
    for (const [concept, keys] of Object.entries(editor.editor))
    {
        const color = descriptor.editor[concept];
        if (!color) throw new Error(`editor-jedit.yaml: unknown editor concept "${concept}"`);
        for (const key of keys) lines.push(line(key, argb(color)));
    }

    // Token styles
    for (const [style, concepts] of Object.entries(editor.styles))
    {
        lines.push(line(`view.style.${style}`, styleValue(descriptor, style, concepts)));
    }
    return [{ path: OUTPUT, content: `${lines.join('\n')}\n` }];
}

module.exports = { name, generate };
