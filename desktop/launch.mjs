import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..', 'frontend');
const mode = process.argv[2] || 'dev';

const env = { ...process.env, VITE_PLATFORM: 'desktop' };
const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = mode === 'build' ? ['vite', 'build'] : ['vite', '--open', '/?platform=desktop'];

const child = spawn(cmd, args, {
  cwd: frontendDir,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

child.on('exit', (code) => process.exit(code ?? 0));
