/**
 * public/data/minerals.json 内に外部 URL (https://...) のままのサムネイルがあれば
 * public/thumbnails/<shortcode>.jpg へダウンロード保存し、ローカル相対パスへ書き換える。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'public', 'data', 'minerals.json');
const THUMB_DIR = path.join(ROOT, 'public', 'thumbnails');

async function main() {
  if (!fs.existsSync(DATA_FILE)) {
    console.log('[cache-thumbnails] minerals.json not found, skipping.');
    return;
  }

  const dataset = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const specimens = Array.isArray(dataset.specimens) ? dataset.specimens : [];
  const targets = specimens.filter(
    (s) => s.shortcode && typeof s.thumbnailUrl === 'string' && /^https?:\/\//i.test(s.thumbnailUrl)
  );

  if (targets.length === 0) {
    console.log('[cache-thumbnails] All thumbnails are already cached locally.');
    return;
  }

  fs.mkdirSync(THUMB_DIR, { recursive: true });
  let updated = 0;
  let failed = 0;

  let index = 0;
  const workers = Array.from({ length: Math.min(6, targets.length) }, async () => {
    while (index < targets.length) {
      const s = targets[index++];
      const fileName = `${s.shortcode}.jpg`;
      const filePath = path.join(THUMB_DIR, fileName);
      if (fs.existsSync(filePath) && fs.statSync(filePath).size > 0) {
        s.thumbnailUrl = `./thumbnails/${fileName}`;
        updated += 1;
        continue;
      }
      try {
        const res = await fetch(s.thumbnailUrl);
        if (!res.ok) {
          failed += 1;
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 100) {
          failed += 1;
          continue;
        }
        fs.writeFileSync(filePath, buf);
        s.thumbnailUrl = `./thumbnails/${fileName}`;
        updated += 1;
      } catch {
        failed += 1;
      }
    }
  });

  await Promise.all(workers);

  if (updated > 0) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(dataset, null, 2), 'utf8');
  }
  console.log(`[cache-thumbnails] cached=${updated}, failed=${failed}, totalTargets=${targets.length}`);
}

main().catch((err) => {
  console.warn('[cache-thumbnails] Warning:', err instanceof Error ? err.message : err);
});
