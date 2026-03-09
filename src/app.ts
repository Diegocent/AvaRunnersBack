/**
 * Aplicación Express de AvaRunners.
 * Monta CORS, JSON, rutas y Swagger; el manejo de errores va al final.
 */
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerJsDoc from 'swagger-jsdoc';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';

import authRutas from './routes/auth.rutas';
import equipoRutas from './routes/equipo.rutas';
import territorioRutas from './routes/territorio.rutas';
import actividadRutas from './routes/actividad.rutas';
import desafioVsRutas from './routes/desafioVs.rutas';
import rankingRutas from './routes/ranking.rutas';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AvaRunners API',
      version: '1.0.0',
      description: 'API Backend para AvaRunners - Un juego de conquista de territorios corriendo en Paraguay',
    },
    servers: [
      {
        url: `http://localhost:${env.port}`,
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use('/auth', authRutas);
app.use('/equipos', equipoRutas);
app.use('/territorios', territorioRutas);
app.use('/actividades', actividadRutas);
app.use('/vs', desafioVsRutas);
app.use('/rankings', rankingRutas);

app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a la API de AvaRunners',
    descripcion: 'Juego de conquista de territorios corriendo en Paraguay',
    documentacion: `http://localhost:${env.port}/api-docs`,
    endpoints: {
      autenticacion: '/auth (registrar, iniciar-sesion, cerrar-sesion, mi-perfil)',
      equipos: '/equipos',
      territorios: '/territorios',
      actividades: '/actividades',
      desafios: '/vs (desafíos jugador vs jugador)',
      rankings: '/rankings',
    },
  });
});

app.use(errorHandler);

export default app;
