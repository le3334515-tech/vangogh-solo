import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'src');
const outFile = path.join(root, 'index.html');
const checkOnly = process.argv.includes('--check');

function resolveInjections(text) {
  return text.replace(/\/\* @INJECT:([A-Za-z0-9_./-]+) \*\//g, (_, rel) => {
    const filePath = path.join(srcDir, rel);
    const content = fs.readFileSync(filePath, 'utf8');
    return resolveInjections(content);
  });
}

const template = fs.readFileSync(path.join(srcDir, 'index.template.html'), 'utf8');
const built = resolveInjections(template);
const builtBuf = Buffer.from(built, 'utf8');
const builtSha = crypto.createHash('sha256').update(builtBuf).digest('hex');

if (checkOnly) {
  const existingBuf = fs.readFileSync(outFile);
  const existingSha = crypto.createHash('sha256').update(existingBuf).digest('hex');
  if (builtSha !== existingSha) {
    console.error('MISMATCH:', { builtSha, existingSha, builtLen: builtBuf.length, existingLen: existingBuf.length });
    process.exit(1);
  }
  console.log('VERIFIED BYTE-FOR-BYTE:', path.basename(root), 'index.html', builtBuf.length, 'bytes, sha256=' + builtSha.slice(0, 16));
} else {
  fs.writeFileSync(outFile, builtBuf);
  console.log('BUILT:', path.basename(root), 'index.html', builtBuf.length, 'bytes, sha256=' + builtSha.slice(0, 16));
}
