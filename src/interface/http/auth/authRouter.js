import { Router } from 'express';
import { AuthController } from './AuthController.js';

const authRouter = Router();

authRouter.get('/login', AuthController.formularioLogin);
authRouter.post('/login', AuthController.login);
authRouter.post('/logout', AuthController.logout);

export default authRouter;
