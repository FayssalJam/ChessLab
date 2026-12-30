// Même protocole que le Web Worker, avec l'exécutable Node de l'archive npm.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../node_modules/stockfish/bin/stockfish-19-lite-single.js', import.meta.url));

export function stockfishWorker() {
  const child = spawn(process.execPath, [script], { stdio: ['pipe', 'pipe', 'inherit'] });
  const worker = {
    postMessage(command) { child.stdin.write(command + '\n'); },
    terminate() { child.kill(); },
  };
  const failed = () => worker.onerror();
  child.on('error', failed);
  child.on('close', failed);
  child.stdin.on('error', failed);
  const output = createInterface({ input: child.stdout });
  output.on('error', failed);
  output.on('line', data => worker.onmessage({ data }));
  return worker;
}
