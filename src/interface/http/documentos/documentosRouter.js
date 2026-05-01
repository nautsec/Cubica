import { Router } from 'express';
import { lista, ver } from './DocumentosController.js';

const router = Router();

// Todos los roles autenticados pueden ver el repositorio documental
router.get('/', lista);
router.get('/:id', ver);

export default router;
