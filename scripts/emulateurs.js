// Démarre les émulateurs Firebase et garde leurs données entre deux lancements (dossier .emulateurs).
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const args = ['emulators:start', '--project', 'demo-pilotage-logement', '--export-on-exit=./.emulateurs'];
if (existsSync('.emulateurs/firebase-export-metadata.json')) args.push('--import=./.emulateurs');

const enfant = spawn('npx', ['firebase', ...args], { shell: true, stdio: 'inherit' });
enfant.on('exit', (code) => process.exit(code ?? 0));
