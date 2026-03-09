import { Router } from 'express';
import { AuthControlador } from '../controllers/AuthControlador';
import { AuthServicio } from '../services/AuthServicio';
import { authRepositorio, equipoRepositorio, territorioRepositorio } from '../repositories';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

const authServicio = new AuthServicio(authRepositorio, equipoRepositorio, territorioRepositorio);
const authControlador = new AuthControlador(authServicio);

export { authRepositorio, equipoRepositorio, territorioRepositorio };

/**
 * @swagger
 * components:
 *   schemas:
 *     RegistrarUsuario:
 *       type: object
 *       required:
 *         - nombreUsuario
 *         - email
 *         - contrasena
 *         - equipoId
 *       properties:
 *         nombreUsuario:
 *           type: string
 *           description: Nombre de usuario
 *         email:
 *           type: string
 *           description: Correo electrónico
 *         contrasena:
 *           type: string
 *           description: Contraseña del usuario
 *         confirmarContrasena:
 *           type: string
 *           description: Opcional. Si se envía, debe coincidir con contrasena
 *         equipoId:
 *           type: string
 *           format: uuid
 *           description: ID del equipo en la base de datos (obtener de GET /equipos o GET /equipos/para-registro)
 *       example:
 *         nombreUsuario: corredor123
 *         email: corredor@ejemplo.com
 *         contrasena: contrasenaSegura123
 *         equipoId: "11111111-1111-1111-1111-111111111111"
 *     IniciarSesion:
 *       type: object
 *       required:
 *         - email
 *         - contrasena
 *       properties:
 *         email:
 *           type: string
 *         contrasena:
 *           type: string
 *       example:
 *         email: corredor@ejemplo.com
 *         contrasena: contrasenaSegura123
 *     RespuestaAuth:
 *       type: object
 *       properties:
 *         tokenAcceso:
 *           type: string
 *         usuario:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             nombreUsuario:
 *               type: string
 *             email:
 *               type: string
 *             equipo:
 *               type: string
 *             kmTotales:
 *               type: number
 *     EstadisticasUsuario:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         nombreUsuario:
 *           type: string
 *         email:
 *           type: string
 *         equipo:
 *           type: string
 *         kmTotales:
 *           type: number
 *         territoriosControlados:
 *           type: number
 *         ranking:
 *           type: number
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Endpoints de autenticación
 */

/**
 * @swagger
 * /auth/registrar:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegistrarUsuario'
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RespuestaAuth'
 *       400:
 *         description: Email o nombre de usuario ya existe
 */
router.post('/registrar', authControlador.registrar);

/**
 * @swagger
 * /auth/iniciar-sesion:
 *   post:
 *     summary: Iniciar sesión con email y contraseña
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IniciarSesion'
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RespuestaAuth'
 *       401:
 *         description: Credenciales inválidas
 */
router.post('/iniciar-sesion', authControlador.iniciarSesion);

/**
 * @swagger
 * /auth/refrescar-token:
 *   post:
 *     summary: Refrescar token de acceso con refresh token
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Nuevo token de acceso y refresh token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RespuestaAuth'
 *       401:
 *         description: Refresh token inválido o expirado
 */
router.post('/refrescar-token', authControlador.refrescarToken);

/**
 * @swagger
 * /auth/registrar-paso1:
 *   post:
 *     summary: Registro paso 1 - email, usuario y contraseña
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombreUsuario, email, contrasena]
 *             properties:
 *               nombreUsuario:
 *                 type: string
 *               email:
 *                 type: string
 *               contrasena:
 *                 type: string
 *               confirmarContrasena:
 *                 type: string
 *     responses:
 *       201:
 *         description: Usuario creado (paso 1). Devuelve tokenAcceso y refreshToken.
 *       400:
 *         description: Email o nombre de usuario ya existe
 */
router.post('/registrar-paso1', authControlador.registrarPaso1);

/**
 * @swagger
 * /auth/registrar-paso2:
 *   put:
 *     summary: Registro paso 2 - selección de avatar (URL Cloudinary)
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [urlAvatar]
 *             properties:
 *               urlAvatar:
 *                 type: string
 *                 description: URL del avatar en Cloudinary
 *     responses:
 *       200:
 *         description: Avatar actualizado
 *       401:
 *         description: No autenticado
 */
router.put('/registrar-paso2', authMiddleware, authControlador.registrarPaso2);

/**
 * @swagger
 * /auth/registrar-paso3:
 *   put:
 *     summary: Registro paso 3 - selección de equipo por ID
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [equipoId]
 *             properties:
 *               equipoId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Equipo asignado al usuario
 *       400:
 *         description: Equipo no encontrado
 *       401:
 *         description: No autenticado
 */
router.put('/registrar-paso3', authMiddleware, authControlador.registrarPaso3);

/**
 * @swagger
 * /auth/cerrar-sesion:
 *   post:
 *     summary: Cerrar sesión del usuario actual
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 */
router.post('/cerrar-sesion', authMiddleware, authControlador.cerrarSesion);

/**
 * @swagger
 * /auth/mi-perfil:
 *   get:
 *     summary: Obtener información y estadísticas del usuario actual
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información y estadísticas del usuario
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EstadisticasUsuario'
 *       401:
 *         description: No autenticado
 */
router.get('/mi-perfil', authMiddleware, authControlador.obtenerMiPerfil);

export default router;

