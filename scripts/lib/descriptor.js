// Loads the theme descriptor for any generator: reads the color and concept files, checks
// every reference, and resolves color names and inheritance. Editor files (editor-*.yaml)
// belong to their generators and are not read here.
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

// What the descriptor files may contain
const HEX = /^#([0-9A-F]{6}|[0-9A-F]{8})$/i;
const STYLES = ['bold', 'italic', 'underline', 'strikethrough'];
const LANGUAGE_FILE = /^concepts-(.+)\.yaml$/;

// Carries every problem found, not only the first
class DescriptorError extends Error
{
    constructor(where, problems)
    {
        super(`${where}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
        this.name = 'DescriptorError';
        this.problems = problems;
    }
}

// Small checks on parsed YAML
const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (map, key) => Object.prototype.hasOwnProperty.call(map, key);

// "a/b/c" -> ["a/b/c", "a/b", "a"]
const lineage = (role) => role.split('/').map((_, i, parts) => parts.slice(0, parts.length - i).join('/'));

// Parses one file, naming it if it is broken
function readYaml(file)
{
    try
    {
        return YAML.parse(fs.readFileSync(file, 'utf8'));
    }
    catch (error)
    {
        throw new DescriptorError(file, [error.message]);
    }
}

// Returns every problem across the files, so they can all be fixed at once.
function validate({ colors, concepts, languages })
{
    // Helpers that record problems as they check
    const problems = [];
    const entries = (value, where) =>
    {
        if (isMap(value)) return Object.entries(value);
        problems.push(`${where}: missing or not a mapping`);
        return [];
    };
    const onlySections = (value, allowed, where) =>
    {
        for (const name of Object.keys(isMap(value) ? value : {}))
        {
            if (!allowed.includes(name)) problems.push(`${where}: unknown section "${name}"`);
        }
    };

    // The palette: every entry must be a hex color
    onlySections(colors, ['palette'], 'colors.yaml');
    const palette = isMap(colors?.palette) ? colors.palette : {};
    for (const [name, hex] of entries(colors?.palette, 'colors.yaml palette'))
    {
        if (typeof hex !== 'string' || !HEX.test(hex))
        {
            problems.push(`colors.yaml ${name}: "${hex}" is not "#RRGGBB" or "#RRGGBBAA"`);
        }
    }

    // Checks shared by the general and language files
    const checkColor = (name, where) =>
    {
        if (!has(palette, name)) problems.push(`${where}: unknown color name "${name}"`);
    };
    const checkStyle = (entry, where) =>
    {
        if (!isMap(entry))
        {
            problems.push(`${where}: expected {color, style}, got "${entry}"`);
            return;
        }
        for (const key of Object.keys(entry))
        {
            if (!['color', 'background', 'style'].includes(key)) problems.push(`${where}: unknown key "${key}"`);
        }
        if (has(entry, 'color')) checkColor(entry.color, where);
        if (has(entry, 'background')) checkColor(entry.background, where);
        if (!has(entry, 'style')) return;
        if (!Array.isArray(entry.style)) problems.push(`${where}: style must be a list`);
        else
        {
            for (const style of entry.style)
            {
                if (!STYLES.includes(style)) problems.push(`${where}: unknown font style "${style}"`);
            }
        }
    };

    // General concepts
    onlySections(concepts, ['meta', 'editor', 'syntax'], 'concepts.yaml');
    for (const [role, name] of entries(concepts?.editor, 'concepts.yaml editor'))
    {
        checkColor(name, `concepts.yaml editor ${role}`);
    }
    const syntax = entries(concepts?.syntax, 'concepts.yaml syntax');
    for (const [role, entry] of syntax) checkStyle(entry, `concepts.yaml ${role}`);
    const general = new Set(syntax.map(([role]) => role));

    // Language files may only refine what exists in general
    for (const [language, roles] of Object.entries(languages))
    {
        const file = `concepts-${language}.yaml`;
        for (const [role, entry] of entries(roles, file))
        {
            checkStyle(entry, `${file} ${role}`);
            if (!lineage(role).some((level) => general.has(level)))
            {
                problems.push(`${file} ${role}: no general concept at or above it`);
            }
        }
    }

    return problems;
}

// Turns checked files into the object the generators use
function build({ colors, concepts, languages }, directory)
{
    const { palette } = colors;
    const { meta = {}, editor, syntax } = concepts;

    // Palette name -> hex value
    const color = (name) =>
    {
        if (!has(palette, name)) throw new Error(`unknown color name "${name}"`);
        return palette[name].toUpperCase();
    };

    // Color, background and style are inherited separately. At each level of the path, the language's
    // entry wins over the general one.
    function role(concept, language)
    {
        // Find the language's own entries, and check the concept exists
        let refinements = {};
        if (language !== undefined)
        {
            if (!has(languages, language)) throw new Error(`unknown language "${language}"`);
            refinements = languages[language];
        }
        if (!has(syntax, concept) && !has(refinements, concept))
        {
            throw new Error(`unknown concept "${concept}"${language ? ` for language "${language}"` : ''}`);
        }

        // Take each attribute from the nearest level that sets it
        let name;
        let background;
        let style;
        for (const level of lineage(concept))
        {
            for (const roles of [refinements, syntax])
            {
                if (!has(roles, level)) continue;
                name ??= roles[level].color;
                background ??= roles[level].background;
                style ??= roles[level].style;
            }
        }

        // Grouping concepts such as "markup" have no color of their own.
        return {
            color: name === undefined ? undefined : color(name),

            // Present only for the few concepts that sit on a color of their own.
            ...(background !== undefined && { background: color(background) }),
            style: [...(style ?? [])],
        };
    }

    // Resolved values, ready to use
    return {
        directory,
        meta,
        color,
        role,
        syntaxRoles: Object.keys(syntax),
        languageRoles: Object.fromEntries(Object.entries(languages).map(([l, roles]) => [l, Object.keys(roles)])),
        editor: Object.fromEntries(Object.entries(editor).map(([r, name]) => [r, color(name)])),

        // The files as written, for tools that care about names rather than resolved values.
        source: { palette, editor, syntax, languages },
    };
}

// Reads a descriptor folder, or throws with everything wrong in it
function loadDescriptor(directory)
{
    const languages = {};
    for (const file of fs.readdirSync(directory).sort())
    {
        const match = file.match(LANGUAGE_FILE);
        if (match) languages[match[1]] = readYaml(path.join(directory, file));
    }

    // Read the other two files and check all of them together
    const files = {
        colors: readYaml(path.join(directory, 'colors.yaml')),
        concepts: readYaml(path.join(directory, 'concepts.yaml')),
        languages,
    };
    const problems = validate(files);
    if (problems.length) throw new DescriptorError(directory, problems);
    return build(files, directory);
}

module.exports = { loadDescriptor, DescriptorError, readYaml };
