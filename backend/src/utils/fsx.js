import fs from 'fs';
import fsp from 'fs/promises';

export async function ensureDir(p) {
  await fsp.mkdir(p, { recursive: true });
}

export async function tailFile(p, maxBytes = 8192) {
  const stat = await fsp.stat(p).catch(() => ({ size: 0 }));
  const fd = await fsp.open(p, 'r').catch(() => null);
  if (!fd) return '';
  const start = Math.max(0, stat.size - maxBytes);
  const len = stat.size - start;
  const buf = Buffer.alloc(len);
  await fd.read(buf, 0, len, start);
  await fd.close();
  return buf.toString('utf8');
}
