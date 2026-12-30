/**
 * TypeScript 版 scripts/sync-instagram.ts を同梱 esbuild でバンドルし実行するランナー。
 * src/lib/captionParser.ts や src/data/* と単一ソースを共有します。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryFile = path.join(__dirname, 'sync-instagram.ts');
const bundleFile = path.join(__dirname, '.sync-runner.mjs');

try {
  await build({
    entryPoints: [entryFile],
    outfile: bundleFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    logLevel: 'silent',
  });

  const result = spawnSync(process.execPath, [bundleFile, ...process.argv.slice(2)], {
    stdio: 'inherit',
  });

  process.exitCode = result.status ?? 1;
} finally {
  if (fs.existsSync(bundleFile)) {
    fs.rmSync(bundleFile, { force: true });
  }
}
