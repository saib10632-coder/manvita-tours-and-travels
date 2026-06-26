import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'data');
const storePath = join(dataDir, 'store.json');

if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

const DEFAULT = { customers: [], wallets: [], orders: [] };

function load() {
  if (!existsSync(storePath)) {
    writeFileSync(storePath, JSON.stringify(DEFAULT, null, 2));
    return structuredClone(DEFAULT);
  }
  return JSON.parse(readFileSync(storePath, 'utf8'));
}

function save(data) {
  writeFileSync(storePath, JSON.stringify(data, null, 2));
}

const db = {
  data: load(),
  persist() { save(this.data); },
  reset() { this.data = structuredClone(DEFAULT); this.persist(); },
};

export default db;
