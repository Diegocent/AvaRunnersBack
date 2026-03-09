/**
 * Servicio de desafíos VS: crear, listar, completar y resolver ganador (conquista de territorio).
 */
import { IDesafioVsRepositorio } from '../repositories/DesafioVsRepositorio';
import { IAuthRepositorio } from '../repositories/AuthRepositorio';
import { ITerritorioRepositorio } from '../repositories/TerritorioRepositorio';
import { IEquipoRepositorio } from '../repositories/EquipoRepositorio';
import { DesafioVs, EstadoDesafioVs, CrearDesafioVsDto, CompletarDesafioVsDto, RespuestaDesafioVs } from '../models/DesafioVs';
import { TipoEquipo } from '../models/Usuario';
import { AppError } from '../middlewares/errorHandler';

export class DesafioVsServicio {
  constructor(
    private desafioVsRepositorio: IDesafioVsRepositorio,
    private authRepositorio: IAuthRepositorio,
    private territorioRepositorio: ITerritorioRepositorio,
    private equipoRepositorio: IEquipoRepositorio
  ) {}

  async crearDesafio(
    retadorId: string,
    datos: CrearDesafioVsDto
  ): Promise<RespuestaDesafioVs> {
    // Validar que el oponente existe
    const oponente = await this.authRepositorio.buscarPorId(datos.oponenteId);
    if (!oponente) {
      throw new AppError('Oponente no encontrado', 404);
    }

    // Validar que el territorio existe
    const territorio = await this.territorioRepositorio.buscarPorId(datos.territorioId);
    if (!territorio) {
      throw new AppError('Territorio no encontrado', 404);
    }

    // Validar distancia requerida
    if (datos.distanciaRequerida < 1) {
      throw new AppError('La distancia requerida debe ser al menos 1km', 400);
    }

    // Verificar que no se desafía a sí mismo
    if (retadorId === datos.oponenteId) {
      throw new AppError('No puedes desafiarte a ti mismo', 400);
    }

    // Obtener info del retador
    const retador = await this.authRepositorio.buscarPorId(retadorId);
    if (!retador) {
      throw new AppError('Retador no encontrado', 404);
    }

    // Crear el desafío
    const desafio = await this.desafioVsRepositorio.crear(retadorId, datos);

    return this.mapearARespuesta(desafio);
  }

  async completarDesafio(
    desafioId: string,
    usuarioId: string,
    equipoUsuario: TipoEquipo,
    datos: CompletarDesafioVsDto
  ): Promise<RespuestaDesafioVs> {
    const desafio = await this.desafioVsRepositorio.buscarPorId(desafioId);
    if (!desafio) {
      throw new AppError('Desafío no encontrado', 404);
    }

    // Verificar si el usuario es parte del desafío
    const esRetador = desafio.retadorId === usuarioId;
    const esOponente = desafio.oponenteId === usuarioId;

    if (!esRetador && !esOponente) {
      throw new AppError('No eres parte de este desafío', 403);
    }

    // Verificar si el desafío sigue activo
    if (desafio.estado === EstadoDesafioVs.COMPLETADO || desafio.estado === EstadoDesafioVs.CANCELADO) {
      throw new AppError('Este desafío ya ha terminado', 400);
    }

    // Validar distancia
    if (datos.distanciaKm < 0) {
      throw new AppError('La distancia debe ser positiva', 400);
    }

    // Actualizar la distancia correspondiente
    let desafioActualizado: DesafioVs | null;
    if (esRetador) {
      if (desafio.distanciaRetador !== null) {
        throw new AppError('Ya has enviado tu distancia', 400);
      }
      desafioActualizado = await this.desafioVsRepositorio.actualizarDistanciaRetador(desafioId, datos.distanciaKm);
    } else {
      if (desafio.distanciaOponente !== null) {
        throw new AppError('Ya has enviado tu distancia', 400);
      }
      desafioActualizado = await this.desafioVsRepositorio.actualizarDistanciaOponente(desafioId, datos.distanciaKm);
    }

    if (!desafioActualizado) {
      throw new AppError('Error al actualizar el desafío', 500);
    }

    // Verificar si ambos jugadores han enviado su distancia
    if (desafioActualizado.distanciaRetador !== null && desafioActualizado.distanciaOponente !== null) {
      // Determinar ganador
      let ganadorId: string;
      const retadorCumplioRequisito = desafioActualizado.distanciaRetador >= desafioActualizado.distanciaRequerida;
      const oponenteCumplioRequisito = desafioActualizado.distanciaOponente >= desafioActualizado.distanciaRequerida;

      if (retadorCumplioRequisito && !oponenteCumplioRequisito) {
        ganadorId = desafioActualizado.retadorId;
      } else if (!retadorCumplioRequisito && oponenteCumplioRequisito) {
        ganadorId = desafioActualizado.oponenteId;
      } else if (retadorCumplioRequisito && oponenteCumplioRequisito) {
        // Ambos cumplieron, gana el de mayor distancia
        ganadorId = desafioActualizado.distanciaRetador >= desafioActualizado.distanciaOponente
          ? desafioActualizado.retadorId
          : desafioActualizado.oponenteId;
      } else {
        // Ninguno cumplió, gana el de mayor distancia
        ganadorId = desafioActualizado.distanciaRetador >= desafioActualizado.distanciaOponente
          ? desafioActualizado.retadorId
          : desafioActualizado.oponenteId;
      }

      // Completar el desafío
      desafioActualizado = await this.desafioVsRepositorio.completar(desafioId, ganadorId);

      // Actualizar propiedad del territorio
      const ganador = await this.authRepositorio.buscarPorId(ganadorId);
      if (ganador?.equipo && desafioActualizado) {
        const equipo = await this.equipoRepositorio.buscarPorTipo(ganador.equipo);
        if (equipo) {
          const territorio = await this.territorioRepositorio.buscarPorId(desafioActualizado.territorioId);
          const equipoAnteriorId = territorio?.controladoPor;

          await this.territorioRepositorio.conquistar(desafioActualizado.territorioId, equipo.id, ganadorId);

          // Actualizar estadísticas del equipo
          await this.equipoRepositorio.actualizarEstadisticas(equipo.id, 0, 1);
          if (equipoAnteriorId && equipoAnteriorId !== equipo.id) {
            await this.equipoRepositorio.actualizarEstadisticas(equipoAnteriorId, 0, -1);
          }
        }
      }
    }

    // Actualizar km totales del usuario
    await this.authRepositorio.actualizarKmTotales(usuarioId, datos.distanciaKm);

    // Actualizar km totales del equipo
    const equipo = await this.equipoRepositorio.buscarPorTipo(equipoUsuario);
    if (equipo) {
      await this.equipoRepositorio.actualizarEstadisticas(equipo.id, datos.distanciaKm, 0);
    }

    return this.mapearARespuesta(desafioActualizado!);
  }

  async obtenerMisDesafios(usuarioId: string): Promise<RespuestaDesafioVs[]> {
    const desafios = await this.desafioVsRepositorio.buscarPorUsuarioId(usuarioId);
    return Promise.all(desafios.map(d => this.mapearARespuesta(d)));
  }

  async obtenerDesafiosPendientes(usuarioId: string): Promise<RespuestaDesafioVs[]> {
    const desafios = await this.desafioVsRepositorio.buscarPendientesPorUsuarioId(usuarioId);
    return Promise.all(desafios.map(d => this.mapearARespuesta(d)));
  }

  private async mapearARespuesta(desafio: DesafioVs): Promise<RespuestaDesafioVs> {
    const retador = await this.authRepositorio.buscarPorId(desafio.retadorId);
    const oponente = await this.authRepositorio.buscarPorId(desafio.oponenteId);
    const territorio = await this.territorioRepositorio.buscarPorId(desafio.territorioId);

    let nombreGanador: string | null = null;
    if (desafio.ganadorId) {
      const ganador = await this.authRepositorio.buscarPorId(desafio.ganadorId);
      nombreGanador = ganador?.nombreUsuario || null;
    }

    return {
      id: desafio.id,
      retador: {
        id: desafio.retadorId,
        nombreUsuario: retador?.nombreUsuario || 'Desconocido',
        equipo: retador?.equipo || 'Desconocido',
        distancia: desafio.distanciaRetador,
      },
      oponente: {
        id: desafio.oponenteId,
        nombreUsuario: oponente?.nombreUsuario || 'Desconocido',
        equipo: oponente?.equipo || 'Desconocido',
        distancia: desafio.distanciaOponente,
      },
      territorio: {
        id: desafio.territorioId,
        nombre: territorio?.nombre || 'Desconocido',
      },
      distanciaRequerida: desafio.distanciaRequerida,
      ganadorId: desafio.ganadorId,
      nombreGanador,
      estado: desafio.estado,
      fechaCreacion: desafio.fechaCreacion,
      fechaCompletado: desafio.fechaCompletado,
    };
  }
}

