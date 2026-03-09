import { Router } from 'express';
import { DesafioVsControlador } from '../controllers/DesafioVsControlador';
import { DesafioVsServicio } from '../services/DesafioVsServicio';
import { desafioVsRepositorio, authRepositorio, equipoRepositorio, territorioRepositorio } from '../repositories';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

const desafioVsServicio = new DesafioVsServicio(desafioVsRepositorio, authRepositorio, territorioRepositorio, equipoRepositorio);
const desafioVsControlador = new DesafioVsControlador(desafioVsServicio);

/**
 * @swagger
 * components:
 *   schemas:
 *     CrearDesafio:
 *       type: object
 *       required:
 *         - oponenteId
 *         - territorioId
 *         - distanciaRequerida
 *       properties:
 *         oponenteId:
 *           type: string
 *           description: ID del usuario a desafiar
 *         territorioId:
 *           type: string
 *           description: Territorio en juego
 *         distanciaRequerida:
 *           type: number
 *           minimum: 1
 *           description: Distancia que ambos jugadores deben intentar (en km)
 *       example:
 *         oponenteId: usuario123
 *         territorioId: territorio-1
 *         distanciaRequerida: 5
 *     CompletarDesafio:
 *       type: object
 *       required:
 *         - distanciaKm
 *       properties:
 *         distanciaKm:
 *           type: number
 *           description: Distancia que corriste para este desafío
 *       example:
 *         distanciaKm: 5.2
 *     DesafioVs:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         retador:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             nombreUsuario:
 *               type: string
 *             equipo:
 *               type: string
 *             distancia:
 *               type: number
 *               nullable: true
 *         oponente:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             nombreUsuario:
 *               type: string
 *             equipo:
 *               type: string
 *             distancia:
 *               type: number
 *               nullable: true
 *         territorio:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             nombre:
 *               type: string
 *         distanciaRequerida:
 *           type: number
 *         ganadorId:
 *           type: string
 *           nullable: true
 *         nombreGanador:
 *           type: string
 *           nullable: true
 *         estado:
 *           type: string
 *           enum: [PENDIENTE, EN_PROGRESO, COMPLETADO, CANCELADO]
 *         fechaCreacion:
 *           type: string
 *           format: date-time
 *         fechaCompletado:
 *           type: string
 *           format: date-time
 *           nullable: true
 */

/**
 * @swagger
 * tags:
 *   name: Desafíos VS
 *   description: Desafíos jugador contra jugador
 */

/**
 * @swagger
 * /vs/desafio:
 *   post:
 *     summary: Crear un nuevo desafío VS
 *     tags: [Desafíos VS]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearDesafio'
 *     responses:
 *       201:
 *         description: Desafío creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DesafioVs'
 *       400:
 *         description: Datos inválidos o desafiándote a ti mismo
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Oponente o territorio no encontrado
 */
router.post('/desafio', authMiddleware, desafioVsControlador.crearDesafio);

/**
 * @swagger
 * /vs/{id}/completar:
 *   post:
 *     summary: Enviar tu distancia para un desafío
 *     tags: [Desafíos VS]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del desafío
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CompletarDesafio'
 *     responses:
 *       200:
 *         description: Distancia enviada. Si ambos jugadores enviaron, el desafío se completa.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DesafioVs'
 *       400:
 *         description: Ya enviaste tu distancia o el desafío terminó
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No eres parte de este desafío
 *       404:
 *         description: Desafío no encontrado
 */
router.post('/:id/completar', authMiddleware, desafioVsControlador.completarDesafio);

/**
 * @swagger
 * /vs/mis-desafios:
 *   get:
 *     summary: Obtener todos mis desafíos
 *     tags: [Desafíos VS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de desafíos del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/DesafioVs'
 *       401:
 *         description: No autenticado
 */
router.get('/mis-desafios', authMiddleware, desafioVsControlador.obtenerMisDesafios);

/**
 * @swagger
 * /vs/pendientes:
 *   get:
 *     summary: Obtener mis desafíos pendientes/activos
 *     tags: [Desafíos VS]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de desafíos pendientes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/DesafioVs'
 *       401:
 *         description: No autenticado
 */
router.get('/pendientes', authMiddleware, desafioVsControlador.obtenerDesafiosPendientes);

export default router;

