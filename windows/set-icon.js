// Вписывает значок и сведения о программе в Opora.exe без Windows (чистый JavaScript).
// Запуск: node set-icon.js <путь к Opora.exe>
const fs = require('fs'), path = require('path');
(async () => {
  const ResEdit = await import('resedit'), PELibrary = await import('pe-library');
  const exePath = process.argv[2], version = require('./package.json').version;
  const exe = PELibrary.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = PELibrary.NtExecutableResource.from(exe);
  const icon = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, icon.icons.map(i => i.data));
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  if (vi) {
    const [a, b, c] = version.split('.').map(Number);
    vi.setFileVersion(a, b, c, 0, lang); vi.setProductVersion(a, b, c, 0, lang);
    vi.setStringValues({ lang, codepage: 1200 }, { ProductName: 'Opora', FileDescription: 'Opora — Helfer für Rentner in Trier', CompanyName: 'Opora', LegalCopyright: 'Kostenlos / free', OriginalFilename: 'Opora.exe' });
    vi.outputToResourceEntries(res.entries);
  }
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log('значок и сведения записаны:', exePath);
})().catch(e => { console.error(e); process.exit(1); });
