// JetBrains target: overlays the descriptor on the frozen base scheme and on the base stylesheet
// of the Markdown preview, and returns the content of both; it writes nothing and reads no
// arguments. Everything JetBrains specific comes from editor-jetbrains.yaml and the base assets.
const fs = require('fs');
const path = require('path');
const { DOMParser, XMLSerializer } = require('@xmldom/xmldom');
const { readYaml } = require('./lib/descriptor');

// Target name, base assets and output files
const name = 'jetbrains';
const BASE = path.join(__dirname, 'assets', 'jetbrains', 'base.icls');
const OUTPUT = 'themes/jetbrains/Trond Classic.icls';
const PREVIEW_BASE = path.join(__dirname, 'assets', 'jetbrains', 'preview.css');
const PREVIEW_OUTPUT = 'themes/jetbrains/markdown-preview.css';
const EDITOR_FILE = 'editor-jetbrains.yaml';

// Names a problem in the editor file
const fail = (message) =>
{
    throw new Error(`${EDITOR_FILE}: ${message}`);
};

// "#RRGGBB" -> "rrggbb". Text attributes cannot hold alpha, so it is refused everywhere.
function hex(color)
{
    if (color.length !== 7) fail(`color "${color}" has alpha, which the scheme cannot hold`);
    return color.slice(1).toLowerCase();
}

// Child elements, skipping the whitespace between them
const children = (element) => Array.from(element.childNodes).filter((node) => node.nodeType === 1);

// name -> <option> element, for the options directly under a section
const byName = (section) => new Map(children(section).map((option) => [option.getAttribute('name'), option]));

// Appends a new element on its own line, indented to its depth
function append(parent, tag, attributes, depth)
{
    const document = parent.ownerDocument;
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);

    // Keep the parent's closing tag on its own line
    if (parent.lastChild?.nodeType === 3) parent.removeChild(parent.lastChild);
    parent.appendChild(document.createTextNode(`\n${'  '.repeat(depth)}`));
    parent.appendChild(element);
    parent.appendChild(document.createTextNode(`\n${'  '.repeat(depth - 1)}`));
    return element;
}

// Removes an element together with the indentation before it
function remove(element)
{
    const { parentNode, previousSibling } = element;
    if (previousSibling?.nodeType === 3) parentNode.removeChild(previousSibling);
    parentNode.removeChild(element);
}

// Sets one color in the <colors> section
function setColor(colors, section, key, value)
{
    const option = colors.get(key) ?? append(section, 'option', { name: key }, 2);
    option.setAttribute('value', value);

    // Variants for color blindness would override the theme's color
    option.removeAttribute('deuteranopia');
    option.removeAttribute('protanopia');
    colors.set(key, option);
}

// Removes the named settings from an attribute's <value>, and returns what is left
function drop(value, keys)
{
    for (const setting of children(value))
    {
        if (keys.includes(setting.getAttribute('name'))) remove(setting);
    }
    return children(value).map((setting) => setting.getAttribute('name'));
}

// Gives one attribute the theme's colors. Its text color, background and font style are replaced;
// effects and scroll bar marks, which the descriptor does not define, stay as in the base.
function setAttribute(attributes, section, key, foreground, background)
{
    const option = attributes.get(key) ?? append(section, 'option', { name: key }, 2);
    attributes.set(key, option);

    // It no longer follows another attribute
    option.removeAttribute('baseAttributes');
    const value = children(option)[0] ?? append(option, 'value', {}, 3);
    drop(value, ['FOREGROUND', 'BACKGROUND', 'FONT_TYPE']);

    // Write only what the role has
    if (foreground) append(value, 'option', { name: 'FOREGROUND', value: hex(foreground) }, 4);
    if (background) append(value, 'option', { name: 'BACKGROUND', value: hex(background) }, 4);
}

// Removes the base's text color and style from a code attribute. One with nothing left to show
// is removed altogether: an empty entry would be plain text, where a missing one falls back.
function release(option)
{
    const [value] = children(option);
    if (!value) return;
    const left = drop(value, ['FOREGROUND', 'FONT_TYPE']);
    if (left.includes('BACKGROUND') || left.includes('EFFECT_COLOR')) return;

    // One that follows another attribute keeps doing so
    if (option.hasAttribute('baseAttributes')) remove(value);
    else remove(option);
}

// The preview stylesheet: the base, followed by a rule for each color the theme has
function stylesheet(descriptor, preview)
{
    const rules = [];
    const rule = (selectors, color, background) =>
    {
        const declarations = [];
        if (color) declarations.push(`    color: ${color.toLowerCase()};`);
        if (background) declarations.push(`    background: ${background.toLowerCase()};`);
        rules.push(`${selectors} {\n${declarations.join('\n')}\n}`);
    };

    // Text and background of the page
    const editorColor = (concept) => descriptor.editor[concept] ?? fail(`unknown editor concept "${concept}"`);
    for (const [selector, { foreground, background }] of Object.entries(preview.editor ?? {}))
    {
        rule(selector, foreground && editorColor(foreground), background && editorColor(background));
    }

    // Markdown elements, then the text inside code blocks
    for (const [language, concepts] of [['markdown', preview.markdown], [undefined, preview.syntax]])
    {
        for (const [concept, selectors] of Object.entries(concepts ?? {}))
        {
            const { color, background } = descriptor.role(concept, language);
            rule(selectors.join(', '), color, background);
        }
    }

    const base = fs.readFileSync(PREVIEW_BASE, 'utf8').replace(/\r\n/g, '\n').trimEnd();
    const header = `/* ${descriptor.meta.name}. Generated from descriptor/; do not edit. */`;
    const marker = '/* Theme colors. These override the ones above. */';
    return `${[header, base, marker, ...rules].join('\n\n')}\n`;
}

// Returns the files to write, as paths relative to the repo root.
function generate(descriptor)
{
    const editor = readYaml(path.join(descriptor.directory, EDITOR_FILE));

    // Read the base scheme and give it the theme's name, with no parent
    const document = new DOMParser().parseFromString(fs.readFileSync(BASE, 'utf8'), 'text/xml');
    const scheme = document.documentElement;
    scheme.setAttribute('name', descriptor.meta.name);
    scheme.removeAttribute('parent_scheme');
    const section = (tag) => children(scheme).find((element) => element.tagName === tag);
    const colorSection = section('colors');
    const attributeSection = section('attributes');
    const colors = byName(colorSection);
    const attributes = byName(attributeSection);
    const known = new Set(editor.known);

    // A concept's resolved editor color
    const editorColor = (concept) => descriptor.editor[concept] ?? fail(`unknown editor concept "${concept}"`);

    // Sets an attribute, which must be in the base or listed as known
    const mapped = new Set();
    const style = (key, foreground, background) =>
    {
        if (!attributes.has(key) && !known.has(key)) fail(`unknown attribute "${key}"`);
        setAttribute(attributes, attributeSection, key, foreground, background);
        mapped.add(key);
    };

    // Editor colors
    for (const [concept, keys] of Object.entries(editor.editor))
    {
        const value = hex(editorColor(concept));
        for (const key of keys)
        {
            if (!colors.has(key) && !known.has(key)) fail(`unknown color "${key}"`);
            setColor(colors, colorSection, key, value);
        }
    }

    // Attributes colored by editor concepts
    for (const [key, parts] of Object.entries(editor['editor-attributes']))
    {
        const { foreground, background } = parts;
        style(key, foreground && editorColor(foreground), background && editorColor(background));
    }

    // Syntax attributes: the general ones, then each language's own
    const groups = [[undefined, editor.syntax], ...Object.entries(editor.languages)];
    for (const [language, concepts] of groups)
    {
        for (const [concept, keys] of Object.entries(concepts))
        {
            const { color, background } = descriptor.role(concept, language);
            for (const key of keys) style(key, color, background);
        }
    }

    // Unmapped code, markup and data attributes keep no text color of their own
    for (const [key, option] of attributes)
    {
        if (!mapped.has(key) && editor.code.some((prefix) => key.startsWith(prefix))) release(option);
    }

    // Colors only JetBrains has win over everything else
    for (const [key, colorName] of Object.entries(editor.colors))
    {
        setColor(colors, colorSection, key, hex(descriptor.color(colorName)));
    }

    const content = `${new XMLSerializer().serializeToString(document).trimEnd()}\n`;
    return [
        { path: OUTPUT, content },
        { path: PREVIEW_OUTPUT, content: stylesheet(descriptor, editor.preview ?? {}) },
    ];
}

module.exports = { name, generate };
