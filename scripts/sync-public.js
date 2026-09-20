const fs = require('node:fs');
const path = require('node:path');

const src = path.join(__dirname, '..', 'app', 'dist');
const dest = path.join(__dirname, '..', 'api', 'public');

fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });

console.log(`Copiado ${src} -> ${dest}`);
