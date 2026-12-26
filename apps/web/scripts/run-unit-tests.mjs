import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const scriptDir = fileURLToPath(new URL('.', import.meta.url));
const webRoot = resolve(scriptDir, '..');
const srcDir = join(webRoot, 'src');

async function collectSpecFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectSpecFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith('.spec.ts')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

const specFiles = await collectSpecFiles(srcDir);
if (specFiles.length === 0) {
  console.error('No *.spec.ts files found under src/.');
  process.exit(1);
}

const tempDir = await mkdtemp(join(tmpdir(), 'mr-web-tests-'));
try {
  const outFiles = [];
  for (const specFile of specFiles) {
    const rel = relative(srcDir, specFile)
      .replaceAll('\\', '/')
      .replaceAll('/', '__')
      .replace(/\.ts$/, '.mjs');
    const outFile = join(tempDir, rel);
    await esbuild.build({
      entryPoints: [specFile],
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node22',
      outfile: outFile,
      sourcemap: 'inline',
      logLevel: 'warning',
    });
    outFiles.push(outFile);
  }

  const result = spawnSync(process.execPath, ['--test', ...outFiles], {
    stdio: 'inherit',
    cwd: webRoot,
  });

  if (result.error) {
    throw result.error;
  }
  process.exitCode = result.status ?? 1;
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
