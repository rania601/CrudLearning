// Crée les 5 routes CRUD classiques pour une collection (users, products, tasks...).
//
//   GET    /api/<collection>       -> Read   (liste)
//   GET    /api/<collection>/:id   -> Read   (un élément)
//   POST   /api/<collection>       -> Create
//   PUT    /api/<collection>/:id   -> Update
//   DELETE /api/<collection>/:id   -> Delete
import { Router } from 'express';
import { readDb, writeDb, nextId } from '../db.js';

export function crudRouter(collection, validate) {
  const router = Router();

  // READ - tous les éléments
  router.get('/', (req, res) => {
    res.json(readDb()[collection]);
  });

  // READ - un élément par id
  router.get('/:id', (req, res) => {
    const item = readDb()[collection].find((i) => i.id === Number(req.params.id));
    if (!item) return res.status(404).json({ error: 'Introuvable' });
    res.json(item);
  });

  // CREATE
  router.post('/', (req, res) => {
    const error = validate(req.body);
    if (error) return res.status(400).json({ error });

    const db = readDb();
    const item = { ...req.body, id: nextId(db[collection]) };
    db[collection].push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  // UPDATE
  router.put('/:id', (req, res) => {
    const error = validate(req.body);
    if (error) return res.status(400).json({ error });

    const db = readDb();
    const index = db[collection].findIndex((i) => i.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Introuvable' });

    db[collection][index] = { ...req.body, id: Number(req.params.id) };
    writeDb(db);
    res.json(db[collection][index]);
  });

  // DELETE
  router.delete('/:id', (req, res) => {
    const db = readDb();
    const index = db[collection].findIndex((i) => i.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Introuvable' });

    db[collection].splice(index, 1);
    writeDb(db);
    res.status(204).end();
  });

  return router;
}
