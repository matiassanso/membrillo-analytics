#!/usr/bin/env node
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const informesDir = path.join(repoRoot, 'informes');
const catalogPath = path.join(informesDir, 'informes.json');

const LOWERCASE_WORDS = new Set([
  'a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las',
  'lo', 'los', 'o', 'para', 'por', 'sin', 'sobre', 'u', 'un', 'una', 'y',
]);

function todayArgentinaIso() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/San_Juan',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function gitAddedDate(relPath) {
  try {
    const out = execFileSync(
      'git',
      ['log', '--diff-filter=A', '--follow', '--format=%cs', '-n', '1', '--', relPath],
      { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {
    // Fallback to today's date if git history is unavailable
  }
  return '';
}

function deriveMetaFromFilename(filename) {
  const base = filename.replace(/\.pdf$/i, '').trim();
  let fecha = '';
  let titlePart = base;

  const fullDateMatch = /^(\d{4}-\d{2}-\d{2})[-_\s]+(.+)$/.exec(base);
  const yearMonthMatch = /^(\d{4}-\d{2})[-_\s]+(.+)$/.exec(base);

  if (fullDateMatch) {
    fecha = fullDateMatch[1];
    titlePart = fullDateMatch[2];
  } else if (yearMonthMatch) {
    fecha = `${yearMonthMatch[1]}-01`;
    titlePart = yearMonthMatch[2];
  }

  const words = titlePart
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  const titulo = words
    .map((word, index) => {
      if (word.length >= 2 && word === word.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(word)) {
        return word;
      }
      const lower = word.toLowerCase();
      if (index > 0 && LOWERCASE_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');

  return {
    titulo: titulo || base,
    fecha,
  };
}

async function loadExistingCatalog() {
  try {
    const raw = await readFile(catalogPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.informes)) return parsed.informes;
  } catch {
    // Start fresh if file does not exist or is invalid
  }
  return [];
}

async function main() {
  const entries = await readdir(informesDir, { withFileTypes: true });
  const pdfFiles = entries
    .filter((entry) => entry.isFile() && /\.pdf$/i.test(entry.name))
    .map((entry) => entry.name)
    .toSorted((a, b) => a.localeCompare(b, 'es'));

  const existingList = await loadExistingCatalog();
  const existingByFile = new Map();
  const externalEntries = [];

  for (const item of existingList) {
    if (!item || typeof item !== 'object') continue;
    if (typeof item.archivo === 'string' && item.archivo.trim()) {
      const normalized = item.archivo.trim().replace(/^informes\//, '');
      existingByFile.set(normalized, item);
    } else if (typeof item.url === 'string' && /^https:\/\//i.test(item.url.trim())) {
      externalEntries.push(item);
    }
  }

  const synced = [...externalEntries];

  for (const filename of pdfFiles) {
    const fullPath = path.join(informesDir, filename);
    const fileStats = await stat(fullPath);
    const tamano = formatBytes(fileStats.size);
    const prev = existingByFile.get(filename);

    if (prev) {
      synced.push({
        ...prev,
        archivo: filename,
        tamano: tamano || prev.tamano || '',
      });
    } else {
      const derived = deriveMetaFromFilename(filename);
      const fecha =
        derived.fecha ||
        gitAddedDate(path.posix.join('informes', filename)) ||
        todayArgentinaIso();

      synced.push({
        archivo: filename,
        titulo: derived.titulo,
        fecha,
        categoria: 'Informe PDF',
        resumen: '',
        tamano,
      });
    }
  }

  const ordered = synced.toSorted((a, b) =>
    String(b.fecha ?? '').localeCompare(String(a.fecha ?? '')),
  );

  const nextContent = `${JSON.stringify({ informes: ordered }, null, 2)}\n`;
  let prevContent = '';
  try {
    prevContent = await readFile(catalogPath, 'utf8');
  } catch {
    // No existing file
  }

  if (nextContent !== prevContent) {
    await writeFile(catalogPath, nextContent, 'utf8');
    console.log(`Updated informes/informes.json (${ordered.length} informe(s)).`);
  } else {
    console.log(`informes/informes.json is already up to date (${ordered.length} informe(s)).`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
