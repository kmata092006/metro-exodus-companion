import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const RAW_DIR = join(ROOT, 'raw-wiki-maps');
const MAPS_OUT = join(ROOT, 'public', 'assets', 'maps');
const ICONS_OUT = join(ROOT, 'public', 'assets', 'icons');
const SCRATCH_OUT =
  process.argv[2] ||
  join(
    'C:\\Users\\kmata\\.gemini\\antigravity\\brain\\3c19a4e0-596b-4e4b-8652-deaacf337006\\scratch',
    'extracted-wiki-raw.json',
  );

const MAP_FILES = [
  { file: 'metro-exodus-the-volga.html', slug: 'volga' },
  { file: 'metro-exodus-the-yamantau.html', slug: 'yamantau' },
  { file: 'metro-exodus-the-caspian.html', slug: 'caspian' },
  { file: 'metro-exodus-the-taiga.html', slug: 'taiga' },
  { file: 'metro-exodus-the-dead-city.html', slug: 'dead-city' },
  { file: 'metro-exodus-the-vladivostok.html', slug: 'vladivostok' },
];

const ICON_NAME_MAP = {
  'File:Safehouse.png': 'safehouse.png',
  'File:Mutant Nest.png': 'mutant-nest.png',
  "File:Saul's Van.png": 'sauls-van.png',
  'File:Radiation Zone.png': 'radiation-zone.png',
  'File:Bandit Camp.png': 'bandit-camp.png',
  'File:Objective.png': 'objective.png',
  'File:Upgrade.png': 'suit-upgrade.png',
  'File:Diary.png': 'diary.png',
  'File:Weapon with attachments.png': 'weapon-upgrade.png',
  'File:Postcard.png': 'postcard.png',
  'File:Crafting Mechanical Icon White.png': 'craft-bench.png',
  'File:Bondfire.png': 'bonfire.png',
  'File:Rowboat.png': 'rowboat.png',
  'File:Night vision goggles.png': 'night-vision-goggles.png',
  'File:UI Postcard.png': 'sheet-music.png',
  'File:UI_Postcard.png': 'sheet-music.png',
  "File:Krest's Railcar.png": 'krests-railcar.png',
  "File:Nastya's Teddy.png": 'nastyas-teddy.png',
  'File:Guitar.png': 'guitar.png',
};

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

function isPng(buf) {
  return buf.length >= 8 && buf.subarray(0, 4).equals(PNG_MAGIC);
}

function extractInteractiveMaps(html) {
  const needle = '"interactiveMaps":';
  const pos = html.indexOf(needle);
  if (pos === -1) {
    throw new Error('Could not locate interactiveMaps inside HTML');
  }
  const start = pos + needle.length;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          return JSON.parse(html.slice(start, i + 1));
        }
      }
    }
  }
  throw new Error('Unbalanced JSON braces for interactiveMaps');
}

async function fetchImage(url) {
  const fetchUrl = url.includes('?') ? `${url}&format=original` : `${url}?format=original`;
  const res = await fetch(fetchUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Accept: 'image/png,image/jpeg;q=0.9,*/*;q=0.5',
      Referer: 'https://metrovideogame.fandom.com/',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${fetchUrl}`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

function convertToPngWindows(inputPath, outputPath) {
  const psScript = [
    'Add-Type -AssemblyName System.Drawing;',
    `$src = '${inputPath.replace(/'/g, "''")}';`,
    `$dst = '${outputPath.replace(/'/g, "''")}';`,
    '$img = [System.Drawing.Image]::FromFile($src);',
    'try { $img.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png); } finally { $img.Dispose(); }',
  ].join(' ');
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    stdio: 'pipe',
  });
}

async function downloadAsPng(url, targetPath, scratchDir) {
  const buf = await fetchImage(url);
  mkdirSync(dirname(targetPath), { recursive: true });
  if (isPng(buf)) {
    writeFileSync(targetPath, buf);
    return { bytes: buf.length, converted: false };
  }
  mkdirSync(scratchDir, { recursive: true });
  const tempSrc = join(scratchDir, `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}.img`);
  writeFileSync(tempSrc, buf);
  try {
    convertToPngWindows(tempSrc, targetPath);
    const outBuf = readFileSync(targetPath);
    if (!isPng(outBuf)) {
      throw new Error(`Converted file is not a valid PNG: ${targetPath}`);
    }
    return { bytes: outBuf.length, converted: true };
  } finally {
    try {
      execFileSync('powershell.exe', ['-NoProfile', '-Command', `Remove-Item -Force -ErrorAction SilentlyContinue '${tempSrc.replace(/'/g, "''")}'`]);
    } catch {
      // ignore cleanup error
    }
  }
}

async function main() {
  mkdirSync(MAPS_OUT, { recursive: true });
  mkdirSync(ICONS_OUT, { recursive: true });
  mkdirSync(dirname(SCRATCH_OUT), { recursive: true });

  const scratchTmp = join(dirname(SCRATCH_OUT), 'img-convert-tmp');
  const extracted = {};
  const uniqueIcons = new Map();

  for (const { file, slug } of MAP_FILES) {
    const html = readFileSync(join(RAW_DIR, file), 'utf8');
    const mapsObj = extractInteractiveMaps(html);
    const key = Object.keys(mapsObj)[0];
    const data = mapsObj[key];
    extracted[slug] = {
      sourceFile: file,
      name: data.name,
      bounds: data.bounds,
      backgroundUrl: data.backgroundUrl,
      categories: data.categories,
      markers: data.markers,
    };

    const mapTarget = join(MAPS_OUT, `${slug}.png`);
    if (existsSync(mapTarget) && isPng(readFileSync(mapTarget))) {
      console.log(`[MAP-SKIP] ${slug}.png already exists as valid PNG`);
    } else {
      const info = await downloadAsPng(data.backgroundUrl, mapTarget, scratchTmp);
      console.log(
        `[MAP] ${slug}.png <- ${data.backgroundUrl.split('/').slice(-3, -2)[0]} (${info.bytes} bytes${info.converted ? ', converted to PNG' : ''})`,
      );
    }

    for (const cat of data.categories) {
      if (cat.icon && cat.icon.url && cat.icon.title) {
        if (!uniqueIcons.has(cat.icon.title)) {
          uniqueIcons.set(cat.icon.title, cat.icon.url);
        }
      }
    }
  }

  for (const [wikiTitle, url] of uniqueIcons.entries()) {
    const outName = ICON_NAME_MAP[wikiTitle];
    if (!outName) {
      throw new Error(`No normalized filename mapped for icon: ${wikiTitle} (${url})`);
    }
    const target = join(ICONS_OUT, outName);
    if (existsSync(target) && isPng(readFileSync(target))) {
      console.log(`[ICON-SKIP] ${outName} already exists as valid PNG`);
    } else {
      const info = await downloadAsPng(url, target, scratchTmp);
      console.log(
        `[ICON] ${outName} <- ${wikiTitle} (${info.bytes} bytes${info.converted ? ', converted to PNG' : ''})`,
      );
    }
  }

  // Create direct alias icons for PoiCategory entries that share wiki artwork
  const aliases = [
    ['rowboat.png', 'motorboat.png'],
    ['mutant-nest.png', 'wolf-den.png'],
  ];
  for (const [srcName, dstName] of aliases) {
    const src = join(ICONS_OUT, srcName);
    const dst = join(ICONS_OUT, dstName);
    if (existsSync(src)) {
      copyFileSync(src, dst);
      console.log(`[ICON-ALIAS] ${dstName} <- ${srcName}`);
    }
  }

  writeFileSync(SCRATCH_OUT, JSON.stringify(extracted, null, 2), 'utf8');
  console.log(`[RAW] Saved extracted wiki snapshot to ${SCRATCH_OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
