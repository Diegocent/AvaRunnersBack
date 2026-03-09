import { Router } from 'express';
import { TerritorioControlador } from '../controllers/TerritorioControlador';
import { TerritorioServicio } from '../services/TerritorioServicio';
import { authRepositorio, equipoRepositorio, territorioRepositorio } from '../repositories';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// Configuración de Inyección de Dependencias
const territorioServicio = new TerritorioServicio(territorioRepositorio, equipoRepositorio, authRepositorio);
const territorioControlador = new TerritorioControlador(territorioServicio);

/**
 * @swagger
 * components:
 *   schemas:
 *     Territorio:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         nombre:
 *           type: string
 *         descripcion:
 *           type: string
 *         geometria:
 *           type: object
 *           properties:
 *             tipo:
 *               type: string
 *               enum: [Point, Polygon, MultiPolygon]
 *             coordenadas:
 *               type: array
 *         estado:
 *           type: string
 *           enum: [LIBRE, CONTROLADO, BLOQUEADO]
 *         controladoPor:
 *           type: string
 *           nullable: true
 *         nombreEquipo:
 *           type: string
 *           nullable: true
 *         colorEquipo:
 *           type: string
 *           nullable: true
 *         ultimaConquistaEn:
 *           type: string
 *           format: date-time
 *           nullable: true
 *       example:
 *         id: territorio-1
 *         nombre: Plaza de Armas
 *         descripcion: Centro histórico de Asunción
 *         estado: LIBRE
 *         controladoPor: null
 *     ConquistarTerritorio:
 *       type: object
 *       required:
 *         - distanciaKm
 *       properties:
 *         distanciaKm:
 *           type: number
 *           minimum: 1
 *           description: Distancia corrida en km (mínimo 1km para conquistar)
 *       example:
 *         distanciaKm: 2.5
 *     EstadoTerritorio:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         nombre:
 *           type: string
 *         estado:
 *           type: string
 *         controladoPor:
 *           type: string
 *           nullable: true
 *         nombreEquipo:
 *           type: string
 *           nullable: true
 *         colorEquipo:
 *           type: string
 *           nullable: true
 *         ultimaConquistaEn:
 *           type: string
 *           format: date-time
 *           nullable: true
 */

/**
 * @swagger
 * tags:
 *   name: Territorios
 *   description: Gestión y conquista de territorios
 */

/**
 * @swagger
 * /territorios:
 *   get:
 *     summary: Obtener todos los territorios con su estado
 *     tags: [Territorios]
 *     description: Retorna todos los territorios con geometría y estado de control. Usado por el frontend para renderizar el mapa.
 *     responses:
 *       200:
 *         description: Lista de todos los territorios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Territorio'
 */
router.get('/', territorioControlador.obtenerTodos);

/**
 * @swagger
 * /territorios/{id}:
 *   get:
 *     summary: Obtener territorio por ID
 *     tags: [Territorios]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del territorio
 *     responses:
 *       200:
 *         description: Detalles del territorio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Territorio'
 *       404:
 *         description: Territorio no encontrado
 */
router.get('/:id', territorioControlador.obtenerUno);

/**
 * @swagger
 * /territorios/{id}/estado:
 *   get:
 *     summary: Obtener estado del territorio
 *     tags: [Territorios]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del territorio
 *     responses:
 *       200:
 *         description: Estado del territorio
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EstadoTerritorio'
 *       404:
 *         description: Territorio no encontrado
 */
router.get('/:id/estado', territorioControlador.obtenerEstado);

/**
 * @swagger
 * /territorios/{id}/conquistar:
 *   post:
 *     summary: Conquistar un territorio
 *     tags: [Territorios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del territorio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConquistarTerritorio'
 *     responses:
 *       200:
 *         description: Territorio conquistado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Territorio'
 *       400:
 *         description: Distancia menor a 1km o ya controlado por tu equipo
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Territorio no encontrado
 */
router.post('/:id/conquistar', authMiddleware, territorioControlador.conquistar);

export default router;

