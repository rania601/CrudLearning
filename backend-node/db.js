// Mini "base de données" : un simple fichier JSON lu/écrit sur le disque.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const DB_FILE = new URL('./data/db.json', import.meta.url);

const SEED = {
  users: [
    { id: 1, name: 'Alice Martin', email: 'alice@example.com', role: 'admin' },
    { id: 2, name: 'Bob Durand', email: 'bob@example.com', role: 'user' },
  ],
  products: [
    { id: 1, name: 'Clavier', price: 49.9, stock: 12, category: 'Informatique' },
    { id: 2, name: 'Souris', price: 19.5, stock: 30, category: 'Informatique' },
    { id: 3, name: 'Lampe', price: 25, stock: 5, category: 'Maison' },
  ],
  tasks: [
    { id: 1, title: 'Apprendre le GET', done: true },
    { id: 2, title: 'Apprendre le POST', done: false },
    { id: 3, title: 'Apprendre le PUT et le DELETE', done: false },
  ],
};

export function readDb() {
  if (!existsSync(DB_FILE)) writeDb(SEED);
  return JSON.parse(readFileSync(DB_FILE, 'utf-8'));
}

export function writeDb(data) {
  writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export function nextId(items) {
  return items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
}
