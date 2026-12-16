import { transformAsync } from '@babel/core';
import linker from '@angular/compiler-cli/linker/babel';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { cpSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src/index.html', 'dist/index.html');
await build({
  plugins: [
    {
      name: 'angular',
      setup(b) {
        b.onLoad({ filter: /\.mjs$/ }, async ({ path }) => {
          const code = await readFile(path, 'utf8');
          if (!code.includes('ɵɵngDeclare')) return;
          const result = await transformAsync(code, {
            filename: path,
            plugins: [linker],
            configFile: false,
            babelrc: false,
          });
          return { contents: result.code, loader: 'js' };
        });
      },
    },
  ],
  entryPoints: ['build/main.js'],
  bundle: true,
  format: 'esm',
  outfile: 'dist/app.js',
  minify: true,
  define: { ngDevMode: 'false' },
  legalComments: 'eof',
});
