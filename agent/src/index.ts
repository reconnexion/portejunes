import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { startAgent } from '@activitypods/agent';

const root = path.resolve(import.meta.dirname, '../..');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const frontendDir = path.join(root, 'frontend', 'dist');

// Read by index.html (see frontend/src/Banner.tsx), so that it can be changed without rebuilding
if (process.env.NODE_ENV === 'production') {
  await writeFile(
    path.join(frontendDir, 'maintenance.js'),
    `window.BANNER_MESSAGE = ${JSON.stringify(process.env.BANNER_MESSAGE || '')};\n`
  );
}

await startAgent({
  dataDir: process.env.DATA_DIR || path.join(root, 'data'),
  manifestPath: path.join(root, 'frontend', 'app-manifest.json'),
  frontendDir,
  servicesDir: path.join(import.meta.dirname, 'services')
});
