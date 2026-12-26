// Loads a theme descriptor for any generator: parses the YAML, checks every reference,
// and resolves palette names and role inheritance. Knows nothing about any target's keys.
const fs = require('fs');
const YAML = require('yaml');

const HEX = /^#([0-9A-F]{6}|[0-9A-F]{8})$/i;
const STYLES = ['bold', 'italic', 'underline', 'strikethrough'];
const SECTIONS = ['meta', 'palette', 'editor', 'syntax', 'languages', 'semantic', 'targets'];

class DescriptorError extends Error {
  constructor(file, problems) {
    super(`${file}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    this.name = 'DescriptorError';
    this.problems = problems;
  }
}

const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (map, key) => Object.prototype.hasOwnProperty.call(map, key);

// "a/b/c" -> ["a/b/c", "a/b", "a"]
const lineage = (role) => role.split('/').map((_, i, parts) => parts.slice(0, parts.length - i).join('/'));

// Returns every problem in the parsed descriptor, so they can all be fixed at once.
function validate(data) {
  const problems = [];
  if (!isMap(data)) return ['the file does not hold a mapping'];
  for (const name of Object.keys(data)) {
    if (!SECTIONS.includes(name)) problems.push(`unknown section "${name}"`);
  }

  const section = (value, where) => {
    if (isMap(value)) return Object.entries(value);
    problems.push(`${where}: missing or not a mapping`);
    return [];
  };

  for (const [name, hex] of section(data.palette, 'palette')) {
    if (typeof hex !== 'string' || !HEX.test(hex)) {
      problems.push(`palette ${name}: "${hex}" is not "#RRGGBB" or "#RRGGBBAA"`);
    }
  }
  const palette = isMap(data.palette) ? data.palette : {};
  const checkColor = (name, where) => {
    if (!has(palette, name)) problems.push(`${where}: unknown palette name "${name}"`);
  };
  const checkStyle = (entry, where) => {
    if (!isMap(entry)) {
      problems.push(`${where}: expected {color, style}, got "${entry}"`);
      return;
    }
    for (const key of Object.keys(entry)) {
      if (key !== 'color' && key !== 'style') problems.push(`${where}: unknown key "${key}"`);
    }
    if (has(entry, 'color')) checkColor(entry.color, where);
    if (!has(entry, 'style')) return;
    if (!Array.isArray(entry.style)) problems.push(`${where}: style must be a list`);
    else {
      for (const style of entry.style) {
        if (!STYLES.includes(style)) problems.push(`${where}: unknown font style "${style}"`);
      }
    }
  };

  for (const [role, name] of section(data.editor, 'editor')) checkColor(name, `editor ${role}`);

  const syntax = section(data.syntax, 'syntax');
  for (const [role, entry] of syntax) checkStyle(entry, `syntax ${role}`);
  const general = new Set(syntax.map(([role]) => role));

  for (const [language, roles] of section(data.languages, 'languages')) {
    for (const [role, entry] of section(roles, `languages ${language}`)) {
      checkStyle(entry, `${language} ${role}`);
      if (!lineage(role).some((path) => general.has(path))) {
        problems.push(`${language} ${role}: no general role at or above it`);
      }
    }
  }

  // A semantic kind is either a general role path or a style of its own.
  for (const [kind, entry] of section(data.semantic, 'semantic')) {
    if (typeof entry !== 'string') checkStyle(entry, `semantic ${kind}`);
    else if (!general.has(entry)) problems.push(`semantic ${kind}: unknown role "${entry}"`);
  }

  return problems;
}

function build(data) {
  const { meta = {}, palette, editor, syntax, languages, semantic, targets = {} } = data;

  const color = (name) => {
    if (!has(palette, name)) throw new Error(`unknown palette name "${name}"`);
    return palette[name].toUpperCase();
  };

  // Color and style are inherited separately. At each level of the path, the language's
  // entry wins over the general one.
  function role(path, language) {
    let refinements = {};
    if (language !== undefined) {
      if (!has(languages, language)) throw new Error(`unknown language "${language}"`);
      refinements = languages[language];
    }
    if (!has(syntax, path) && !has(refinements, path)) {
      throw new Error(`unknown role "${path}"${language ? ` for language "${language}"` : ''}`);
    }
    let name;
    let style;
    for (const level of lineage(path)) {
      for (const roles of [refinements, syntax]) {
        if (!has(roles, level)) continue;
        name ??= roles[level].color;
        style ??= roles[level].style;
      }
    }
    // Grouping roles such as "markup" have no color of their own.
    return { color: name === undefined ? undefined : color(name), style: [...(style ?? [])] };
  }

  const resolve = (entry) =>
    typeof entry === 'string'
      ? role(entry)
      : { color: entry.color === undefined ? undefined : color(entry.color), style: [...(entry.style ?? [])] };

  return {
    meta,
    color,
    role,
    syntaxRoles: Object.keys(syntax),
    languageRoles: Object.fromEntries(Object.entries(languages).map(([l, roles]) => [l, Object.keys(roles)])),
    editor: Object.fromEntries(Object.entries(editor).map(([r, name]) => [r, color(name)])),
    semantic: Object.fromEntries(Object.entries(semantic).map(([kind, entry]) => [kind, resolve(entry)])),
    // Target blocks are passed through; each generator reads its own and resolves names with color().
    targets,
    // The descriptor as written, for tools that care about names rather than resolved values.
    source: data,
  };
}

function loadDescriptor(file) {
  let data;
  try {
    data = YAML.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new DescriptorError(file, [error.message]);
  }
  const problems = validate(data);
  if (problems.length) throw new DescriptorError(file, problems);
  return build(data);
}

module.exports = { loadDescriptor, DescriptorError };
