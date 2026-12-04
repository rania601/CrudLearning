import express from 'express';
import cors from 'cors';
import { crudRouter } from './routes/crud.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Une petite fonction de validation par ressource : retourne un message d'erreur ou null.
const validateUser = (b) =>
  !b.name ? 'Le nom est obligatoire' : !b.email ? "L'email est obligatoire" : null;

const validateProduct = (b) =>
  !b.name ? 'Le nom est obligatoire' : b.price == null || b.price < 0 ? 'Prix invalide' : null;

const validateTask = (b) => (!b.title ? 'Le titre est obligatoire' : null);

app.use('/api/users', crudRouter('users', validateUser));
app.use('/api/products', crudRouter('products', validateProduct));
app.use('/api/tasks', crudRouter('tasks', validateTask));

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}/api`);
});
