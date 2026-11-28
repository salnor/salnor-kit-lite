import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

// Compile with TypeScript, which emits Nest's decorator metadata; tsx does not.
const compiler = spawn(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '-p', 'tsconfig.build.json', '--watch', '--preserveWatchOutput'], { stdio: 'inherit' });
const args = [...(process.argv.includes('--inspect') ? ['--inspect'] : []), '--watch', '--enable-source-maps', 'dist/main.js'];
const server = spawn(process.execPath, args, { stdio: 'inherit' });

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  compiler.kill();
  server.kill();
  process.exitCode = code;
}
compiler.on('error', () => stop(1));
server.on('error', () => stop(1));
compiler.on('exit', (code) => stop(code ?? 1));
server.on('exit', (code) => stop(code ?? 1));
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
