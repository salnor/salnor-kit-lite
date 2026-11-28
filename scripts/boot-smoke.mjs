import { spawn } from 'node:child_process';

const mode = process.argv[2];
if (!['dev', 'built'].includes(mode)) throw new Error('Expected dev or built.');
const processToTest = spawn(mode === 'dev' ? 'pnpm' : process.execPath, mode === 'dev' ? ['dev'] : ['dist/main.js'], {
  detached: true,
  env: { ...process.env, PORT: '3098' },
  stdio: 'inherit',
});
try {
  let ready = false;
  for (let attempt = 0; attempt < 60 && !ready; attempt++) {
    if (processToTest.exitCode !== null) throw new Error(`${mode} exited before becoming ready`);
    try {
      const health = await fetch('http://127.0.0.1:3098/v1/health');
      const readiness = await fetch('http://127.0.0.1:3098/v1/health/ready');
      ready = health.status === 200 && readiness.status === 200;
    } catch { /* Server is still starting. */ }
    if (!ready) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!ready) throw new Error(`${mode} did not become healthy within 60 seconds`);
  console.log(`${mode} health and readiness returned 200`);
} finally {
  if (processToTest.pid) {
    try { process.kill(-processToTest.pid, 'SIGTERM'); } catch { /* Already exited. */ }
  }
}
