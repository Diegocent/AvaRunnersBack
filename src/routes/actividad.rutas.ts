import { Router } from 'express';
import { ActividadControlador } from '../controllers/ActividadControlador';
import { ActividadServicio } from '../services/ActividadServicio';
import { actividadRepositorio, authRepositorio, equipoRepositorio, territorioRepositorio } from '../repositories';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

const actividadServicio = new ActividadServicio(
  actividadRepositorio,
  authRepositorio,
  territorioRepositorio,
  equipoRepositorio
);
const actividadControlador = new ActividadControlador(actividadServicio);

/**
 * @swagger
 * components:
 *   schemas:
 *     CrearActividad:
 *       type: object
 *       required:
 *         - distanciaKm
 *       properties:
 *         distanciaKm:
 *           type: number
 *           description: Distancia corrida en kilómetros
 *         territorioId:
 *           type: string
 *           description: ID del territorio opcional para intentar conquistar
 *       example:
 *         distanciaKm: 2.3
 *         territorioId: territorio-1
 *     Actividad:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         usuarioId:
 *           type: string
 *         nombreUsuario:
 *           type: string
 *         territorioId:
 *           type: string
 *           nullable: true
 *         nombreTerritorio:
 *           type: string
 *           nullable: true
 *         distanciaKm:
 *           type: number
 *         intentoConquista:
 *           type: boolean
 *         conquistaExitosa:
 *           type: boolean
 *         fechaCreacion:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   name: Actividades
 *   description: Registro de actividad física
 */

/**
 * @swagger
 * /actividades:
 *   post:
 *     summary: Registrar una nueva actividad
 *     tags: [Actividades]
 *     security:
 *       - bearerAuth: []
 *     description: Registra actividad física (km corridos). Si se proporciona territorioId y distancia >= 1km, intenta conquistar el territorio.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearActividad'
 *     responses:
 *       201:
 *         description: Actividad registrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Actividad'
 *       400:
 *         description: Distancia inválida
 *       401:
 *         description: No autenticado
 */
router.post('/', authMiddleware, actividadControlador.crear);

/**
 * @swagger
 * /actividades/mis-actividades:
 *   get:
 *     summary: Obtener mis actividades
 *     tags: [Actividades]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de actividades del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Actividad'
 *       401:
 *         description: No autenticado
 */
router.get('/mis-actividades', authMiddleware, actividadControlador.obtenerMisActividades);

export default router;

