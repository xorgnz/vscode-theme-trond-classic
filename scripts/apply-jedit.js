// jEdit apply step: merges the generated theme entries into an existing jEdit properties file,
// changing only the theme's keys. It runs only when asked, and backs the file up first.
const fs = require('fs');

// A Java .properties file as a list of entries, each keeping its exact text, so that
// whatever is not replaced is written back byte for byte.
class PropertiesFile
{
    constructor(text)
    {
        // An entry is one line, or several when a line ends in an odd number of backslashes.
        this.entries = [];
        let pending = '';
        for (const line of text.split(/(?<=\n)/))
        {
            pending += line;
            const content = pending.replace(/\r?\n$/, '');
            const continues = !/^\s*[#!]/.test(content) && /(^|[^\\])(\\\\)*\\$/.test(content);
            if (continues) continue;
            this.entries.push(pending);
            pending = '';
        }
        if (pending) this.entries.push(pending);

        // Appended lines follow the file's own line ending.
        this.newline = text.includes('\r\n') ? '\r\n' : '\n';
    }

    // The key an entry sets, or undefined for comments and blank lines.
    static keyOf(entry)
    {
        const match = entry.match(/^[ \t\f]*(?![#!])((?:\\.|[^\\=: \t\f\r\n])+)/);
        return match?.[1];
    }

    // Replaces every entry that sets one of these keys and appends the keys that are missing.
    // `values` maps each key to its whole "key=value" line. Returns how many of each.
    merge(values)
    {
        const found = new Set();
        let changed = 0;
        this.entries = this.entries.map((entry) =>
        {
            const key = PropertiesFile.keyOf(entry);
            if (!values.has(key)) return entry;
            found.add(key);
            const replacement = values.get(key) + (entry.match(/\r?\n$/)?.[0] ?? '');
            if (replacement !== entry) changed++;
            return replacement;
        });

        const missing = [...values.keys()].filter((key) => !found.has(key));
        if (missing.length)
        {
            const last = this.entries.length - 1;
            if (last >= 0 && !this.entries[last].endsWith('\n')) this.entries[last] += this.newline;
            this.entries.push(...missing.map((key) => values.get(key) + this.newline));
        }
        return { changed, added: missing.length };
    }

    toString()
    {
        return this.entries.join('');
    }
}

// `content` is the generated snippet; `file` is the user's properties file, updated in place.
function apply(content, file)
{
    if (!fs.existsSync(file)) throw new Error(`jEdit properties file not found: ${file}`);

    // The theme's own lines, by key.
    const values = new Map();
    for (const line of content.split('\n'))
    {
        const key = PropertiesFile.keyOf(line);
        if (key) values.set(key, line);
    }

    // latin1 maps every byte to one character, so untouched text cannot be re-encoded.
    const properties = new PropertiesFile(fs.readFileSync(file, 'latin1'));
    const { changed, added } = properties.merge(values);

    // Leaving an up-to-date file alone also keeps the backup of what it was before the theme.
    if (!changed && !added) return { changed, added };

    // Nothing is written unless the backup succeeds: a failed copy throws.
    const backup = `${file}.bak`;
    fs.copyFileSync(file, backup);
    fs.writeFileSync(file, properties.toString(), 'latin1');
    return { changed, added, backup };
}

module.exports = { apply };
