/**
 * Punto de entrada del servidor.
 * Levanta la app en el puerto configurado y captura rechazos de promesas no manejados.
 */
import app from './app';
import { env } from './config/env';
import logger from './config/logger';

const PORT = env.port;

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Documentation available at http://localhost:${PORT}/api-docs`);
});

process.on('unhandledRejection', (err: any) => {
  logger.error('UNHANDLED REJECTION! Shutting down...');
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
