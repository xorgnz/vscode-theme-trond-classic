// Writes a .vsix, the package VS Code installs from: a zip with two manifest files and the
// extension's own files under extension/. Entries are stored uncompressed.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Escapes text placed in the XML manifests
const xml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Builds a zip archive in memory from [name, data] pairs
function zip(entries)
{
    const locals = [];
    const directory = [];
    let offset = 0;
    for (const [name, data] of entries)
    {
        const fileName = Buffer.from(name);

        // version, flags, method (stored), time, date (1980-01-01), crc, sizes, name length
        const common = Buffer.alloc(26);
        common.writeUInt16LE(20, 0);
        common.writeUInt16LE(0x0800, 2);
        common.writeUInt16LE(0x21, 8);
        common.writeUInt32LE(zlib.crc32(data), 10);
        common.writeUInt32LE(data.length, 14);
        common.writeUInt32LE(data.length, 18);
        common.writeUInt16LE(fileName.length, 22);

        // One record before the data, and one for the central directory
        const local = Buffer.concat([Buffer.from('PK\x03\x04'), common, fileName, data]);
        const extra = Buffer.alloc(14); // comment length, disk, attributes, offset of the local header
        extra.writeUInt32LE(offset, 10);
        const version = Buffer.alloc(2);
        version.writeUInt16LE(20, 0);
        directory.push(Buffer.concat([Buffer.from('PK\x01\x02'), version, common, extra, fileName]));
        locals.push(local);
        offset += local.length;
    }

    // Close the archive with the directory's size and position
    const size = directory.reduce((total, record) => total + record.length, 0);
    const end = Buffer.alloc(22);
    end.write('PK\x05\x06');
    end.writeUInt16LE(directory.length, 8);
    end.writeUInt16LE(directory.length, 10);
    end.writeUInt32LE(size, 12);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, ...directory, end]);
}

// Packages the theme extension in `root` and returns the path of the .vsix written.
function writeVsix(root, outputDirectory)
{
    // Which files the extension ships
    const read = (file) => fs.readFileSync(path.join(root, file));
    const manifest = JSON.parse(read('package.json'));
    const files = ['package.json', 'README.md', ...manifest.contributes.themes.map((theme) => path.posix.normalize(theme.path))];

    // The two manifests VS Code expects beside the files
    const vsixManifest = `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="${xml(manifest.name)}" Version="${xml(manifest.version)}" Publisher="${xml(manifest.publisher)}"/>
    <DisplayName>${xml(manifest.displayName)}</DisplayName>
    <Description xml:space="preserve">${xml(manifest.description)}</Description>
    <Categories>Themes</Categories>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="${xml(manifest.engines.vscode)}"/>
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
  </Assets>
</PackageManifest>
`;
    const contentTypes = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json"/>
  <Default Extension=".md" ContentType="text/markdown"/>
  <Default Extension=".vsixmanifest" ContentType="text/xml"/>
</Types>
`;

    // Write the package
    const output = path.join(outputDirectory, `${manifest.name}-${manifest.version}.vsix`);
    fs.mkdirSync(outputDirectory, { recursive: true });
    fs.writeFileSync(
        output,
        zip([
            ['extension.vsixmanifest', Buffer.from(vsixManifest)],
            ['[Content_Types].xml', Buffer.from(contentTypes)],
            ...files.map((file) => [`extension/${file}`, read(file)]),
        ]),
    );
    return output;
}

module.exports = { writeVsix };
