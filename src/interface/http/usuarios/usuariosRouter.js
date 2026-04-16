import { Router } from 'express';
import { lista } from './UsuariosController.js';

const router = Router();

router.get('/', lista);

export default router;
