/**
 * Framework: Excel/CSV danh mục → FHIR CodeSystem concepts.
 *
 * Real BYT/BHXH files are not committed. Place files under
 * packages/terminology/data/ and pass --file.
 *
 * Expected CSV columns (header row): code,display[,definition]
 *
 * Example:
 *   npm run import -w @viethuong/terminology -- --file data/icd10-sample.csv --system https://viethuong.vn/fhir/CodeSystem/icd10-byt --name "ICD-10 BYT"
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MedplumClient } from '@medplum/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const out = { file: null, system: null, name: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file') out.file = argv[++i];
    else if (a === '--system') out.system = argv[++i];
    else if (a === '--name') out.name = argv[++i];
    else if (a === '--dry-run') out.dryRun = true;
  }
  return out;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const codeIdx = header.indexOf('code');
  const displayIdx = header.indexOf('display');
  const defIdx = header.indexOf('definition');
  if (codeIdx < 0 || displayIdx < 0) {
    throw new Error('CSV must have code,display columns');
  }
  return lines.slice(1).map((line) => {
    const cols = line.split(',');
    return {
      code: cols[codeIdx]?.trim(),
      display: cols[displayIdx]?.trim(),
      definition: defIdx >= 0 ? cols[defIdx]?.trim() : undefined,
    };
  }).filter((r) => r.code);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file || !args.system) {
    console.log(`Usage: node src/import-excel.mjs --file <csv> --system <url> [--name <name>] [--dry-run]

Scaffold only until BYT/BHXH files are available. Row counts should be reconciled against e.Medical.`);
    // Write a tiny sample so the pipeline is runnable
    const sampleDir = path.join(__dirname, '../data');
    fs.mkdirSync(sampleDir, { recursive: true });
    const sample = path.join(sampleDir, 'sample-doituong.csv');
    if (!fs.existsSync(sample)) {
      fs.writeFileSync(sample, 'code,display\n1,BHYT\n2,Dịch vụ\n3,Miễn phí\n');
      console.log('Wrote sample', sample);
    }
    process.exit(args.file ? 1 : 0);
  }

  const packageRoot = path.join(__dirname, '..');
  const abs = path.isAbsolute(args.file)
    ? args.file
    : fs.existsSync(path.resolve(process.cwd(), args.file))
      ? path.resolve(process.cwd(), args.file)
      : path.resolve(packageRoot, args.file);
  const rows = parseCsv(fs.readFileSync(abs, 'utf8'));
  console.log(`Parsed ${rows.length} concepts from ${abs}`);

  const codeSystem = {
    resourceType: 'CodeSystem',
    url: args.system,
    name: (args.name || 'VietHuongCodeSystem').replace(/\s+/g, ''),
    title: args.name || args.system,
    status: 'active',
    content: 'complete',
    concept: rows.map((r) => ({
      code: r.code,
      display: r.display,
      definition: r.definition,
    })),
  };

  if (args.dryRun) {
    console.log(JSON.stringify(codeSystem, null, 2).slice(0, 500) + '…');
    console.log(`Dry run OK (${rows.length} concepts)`);
    return;
  }

  const medplum = new MedplumClient({ baseUrl: process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/' });
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  if (process.env.MEDPLUM_CLIENT_ID && process.env.MEDPLUM_CLIENT_SECRET) {
    await medplum.startClientLogin(process.env.MEDPLUM_CLIENT_ID, process.env.MEDPLUM_CLIENT_SECRET);
  } else {
    await medplum.startLogin({ email, password });
  }

  const existing = await medplum.searchOne('CodeSystem', `url=${args.system}`);
  const saved = existing?.id
    ? await medplum.updateResource({ ...codeSystem, id: existing.id })
    : await medplum.createResource(codeSystem);
  console.log(`CodeSystem/${saved.id} with ${rows.length} concepts`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
