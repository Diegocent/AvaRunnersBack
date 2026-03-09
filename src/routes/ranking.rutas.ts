import { Router } from 'express';
import { RankingControlador } from '../controllers/RankingControlador';
import { RankingServicio } from '../services/RankingServicio';
import { rankingRepositorio } from '../repositories';

const router = Router();

const rankingServicio = new RankingServicio(rankingRepositorio);
const rankingControlador = new RankingControlador(rankingServicio);

/**
 * @swagger
 * components:
 *   schemas:
 *     RankingUsuario:
 *       type: object
 *       properties:
 *         posicion:
 *           type: number
 *         usuarioId:
 *           type: string
 *         nombreUsuario:
 *           type: string
 *         equipo:
 *           type: string
 *         kmTotales:
 *           type: number
 *         territoriosControlados:
 *           type: number
 *     RankingEquipo:
 *       type: object
 *       properties:
 *         posicion:
 *           type: number
 *         equipoId:
 *           type: string
 *         nombreEquipo:
 *           type: string
 *         tipoEquipo:
 *           type: string
 *         color:
 *           type: string
 *         kmTotales:
 *           type: number
 *         territoriosControlados:
 *           type: number
 *         cantidadMiembros:
 *           type: number
 *     RankingPeriodo:
 *       type: object
 *       properties:
 *         posicion:
 *           type: number
 *         usuarioId:
 *           type: string
 *         nombreUsuario:
 *           type: string
 *         equipo:
 *           type: string
 *         kmPeriodo:
 *           type: number
 *         cantidadActividades:
 *           type: number
 *     RespuestaRanking:
 *       type: object
 *       properties:
 *         periodo:
 *           type: string
 *         fechaInicio:
 *           type: string
 *           format: date-time
 *         fechaFin:
 *           type: string
 *           format: date-time
 *         rankings:
 *           type: array
 */

/**
 * @swagger
 * tags:
 *   name: Rankings
 *   description: Tablas de clasificación y rankings
 */

/**
 * @swagger
 * /rankings/usuarios:
 *   get:
 *     summary: Obtener ranking de usuarios por km totales
 *     tags: [Rankings]
 *     parameters:
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *         description: Cantidad máxima de resultados
 *     responses:
 *       200:
 *         description: Ranking de usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rankings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RankingUsuario'
 */
router.get('/usuarios', rankingControlador.obtenerRankingUsuarios);

/**
 * @swagger
 * /rankings/equipos:
 *   get:
 *     summary: Obtener ranking de equipos por territorios controlados
 *     tags: [Rankings]
 *     responses:
 *       200:
 *         description: Ranking de equipos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rankings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RankingEquipo'
 */
router.get('/equipos', rankingControlador.obtenerRankingEquipos);

/**
 * @swagger
 * /rankings/semanal:
 *   get:
 *     summary: Obtener ranking de actividad semanal
 *     tags: [Rankings]
 *     parameters:
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *         description: Cantidad máxima de resultados
 *     responses:
 *       200:
 *         description: Ranking semanal
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 periodo:
 *                   type: string
 *                 fechaInicio:
 *                   type: string
 *                 fechaFin:
 *                   type: string
 *                 rankings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RankingPeriodo'
 */
router.get('/semanal', rankingControlador.obtenerRankingSemanal);

/**
 * @swagger
 * /rankings/mensual:
 *   get:
 *     summary: Obtener ranking de actividad mensual
 *     tags: [Rankings]
 *     parameters:
 *       - in: query
 *         name: limite
 *         schema:
 *           type: integer
 *         description: Cantidad máxima de resultados
 *     responses:
 *       200:
 *         description: Ranking mensual
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 periodo:
 *                   type: string
 *                 fechaInicio:
 *                   type: string
 *                 fechaFin:
 *                   type: string
 *                 rankings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RankingPeriodo'
 */
router.get('/mensual', rankingControlador.obtenerRankingMensual);

export default router;

