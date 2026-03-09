import { Router } from 'express';
import { EquipoControlador } from '../controllers/EquipoControlador';
import { EquipoServicio } from '../services/EquipoServicio';
import { equipoRepositorio, authRepositorio } from '../repositories';

const router = Router();

// Configuración de Inyección de Dependencias (authRepositorio para porcentaje de usuarios)
const equipoServicio = new EquipoServicio(equipoRepositorio, authRepositorio);
const equipoControlador = new EquipoControlador(equipoServicio);

/**
 * @swagger
 * components:
 *   schemas:
 *     Equipo:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         nombre:
 *           type: string
 *         tipo:
 *           type: string
 *           enum: [ROJO, BLANCO, AZUL]
 *         color:
 *           type: string
 *           description: Código de color hexadecimal
 *         kmTotales:
 *           type: number
 *         territoriosControlados:
 *           type: number
 *         cantidadMiembros:
 *           type: number
 *       example:
 *         id: equipo-rojo
 *         nombre: Equipo Rojo
 *         tipo: ROJO
 *         color: "#FF4444"
 *         kmTotales: 1250.5
 *         territoriosControlados: 15
 *         cantidadMiembros: 50
 */

/**
 * @swagger
 * tags:
 *   name: Equipos
 *   description: Endpoints de gestión de equipos
 */

/**
 * @swagger
 * /equipos:
 *   get:
 *     summary: Obtener todos los equipos
 *     tags: [Equipos]
 *     responses:
 *       200:
 *         description: Lista de todos los equipos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Equipo'
 */
router.get('/', equipoControlador.obtenerTodos);

/**
 * @swagger
 * /equipos/para-registro:
 *   get:
 *     summary: Obtener equipos para pantalla de registro (paso 3) con porcentaje de usuarios
 *     tags: [Equipos]
 *     responses:
 *       200:
 *         description: Lista de equipos con id, nombre, descripcion y porcentajeUsuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 estado:
 *                   type: string
 *                 datos:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       nombre:
 *                         type: string
 *                       descripcion:
 *                         type: string
 *                       porcentajeUsuarios:
 *                         type: number
 */
router.get('/para-registro', equipoControlador.obtenerEquiposParaRegistro);

/**
 * @swagger
 * /equipos/{id}:
 *   get:
 *     summary: Obtener equipo por ID
 *     tags: [Equipos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del equipo
 *     responses:
 *       200:
 *         description: Detalles del equipo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Equipo'
 *       404:
 *         description: Equipo no encontrado
 */
router.get('/:id', equipoControlador.obtenerUno);

export default router;

