import { Login } from '../../../application/auth/Login.js';
import { CrearUsuario } from '../../../application/auth/CrearUsuario.js';
import { SequelizeUsuarioRepository } from '../../../infrastructure/repositories/SequelizeUsuarioRepository.js';

const usuarioRepo = new SequelizeUsuarioRepository();

export const AuthController = {
  /** GET /login */
  formularioLogin(_req, res) {
    res.render('auth/login', { title: 'Iniciar sesión', error: null });
  },

  /** POST /login */
  async login(req, res) {
    const { email, password } = req.body;
    try {
      const { token, usuario } = await new Login(usuarioRepo).ejecutar({ email, password });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 8 * 60 * 60 * 1000, // 8 horas en ms
      });

      res.redirect('/dashboard');
    } catch (err) {
      res.render('auth/login', { title: 'Iniciar sesión', error: err.message });
    }
  },

  /** POST /logout */
  logout(_req, res) {
    res.clearCookie('token');
    res.redirect('/login');
  },
};
