import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

async function compress(dir) {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, file.name);
    if (file.isDirectory()) await compress(path);
    if (!file.isFile() || !/\.(js|css|svg|json|html)$/.test(path)) continue;
    const data = await readFile(path);
    if (data.length < 1024) continue;
    const br = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } });
    if (br.length < data.length) await writeFile(path + '.br', br);
  }
}
await compress(process.cwd());
