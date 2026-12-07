'use strict';
// Rebuild the checked-in Orion demo assets using the existing Gemini toolchain.
const path = require('node:path');
const fs = require('node:fs/promises');
const {createRequire} = require('node:module');
const root = path.resolve(__dirname, '..');
const depsRoot = process.env.ORION_BUILD_DEPS || path.join(root, 'gemini');
const fromGemini = createRequire(path.join(depsRoot, 'package.json'));
const esbuild = fromGemini('esbuild');
const tailwind = fromGemini('tailwindcss');
(async () => {
  const entry = path.join(root, 'gemini/orion-demo/main.tsx');
  const result = await esbuild.build({
    entryPoints:[entry], bundle:true, minify:true, platform:'browser',
    target:['es2020'], format:'iife', outfile:path.join(root, 'assets/orion-demo.js'),
    nodePaths:[path.join(depsRoot, 'node_modules')],
    define:{'process.env.NODE_ENV':'"production"'}, legalComments:'inline', write:false,
  });
  const theme = await fs.readFile(fromGemini.resolve('tailwindcss/theme.css'), 'utf8');
  const compiler = await tailwind.compile(theme + '\n.orion-demo { @tailwind utilities; }');
  const utilities = compiler.build(['grid', 'gap-4']);
  const styles = await fs.readFile(path.join(root, 'gemini/orion-demo/demo.css'), 'utf8');
  const outputs = [
    ['assets/orion-demo.js', result.outputFiles[0].text],
    ['assets/orion-demo.css', utilities + '\n' + styles],
  ];
  for (const [file, content] of outputs) {
    const target = path.join(root, file);
    if (process.argv.includes('--check')) {
      const current = await fs.readFile(target, 'utf8');
      if (current.replace(/\r\n/g, '\n') !== content.replace(/\r\n/g, '\n')) throw Error('Orion demo asset wijkt af van bron: ' + file);
    } else await fs.writeFile(target, content);
  }
  console.log('Orion demo assets ' + (process.argv.includes('--check') ? 'matchen de bron.' : 'gegenereerd uit React-, TypeScript- en Tailwind-bron.'));
})().catch(error => {console.error(error);process.exitCode=1;});
