import { EntradaRankingUsuario, EntradaRankingEquipo, EntradaRankingPeriodo } from '../models/Ranking';
import { Usuario, TipoEquipo } from '../models/Usuario';
import { Equipo } from '../models/Equipo';
import { Actividad } from '../models/Actividad';

/**
 * IRankingRepositorio - Interfaz
 * Define el contrato para acceso a datos de rankings
 */
export interface IRankingRepositorio {
  obtenerRankingUsuarios(limite?: number): Promise<EntradaRankingUsuario[]>;
  obtenerRankingEquipos(): Promise<EntradaRankingEquipo[]>;
  obtenerRankingSemanal(limite?: number): Promise<EntradaRankingPeriodo[]>;
  obtenerRankingMensual(limite?: number): Promise<EntradaRankingPeriodo[]>;
}

/**
 * Dependencias para MockRankingRepositorio
 */
export interface DependenciasRankingRepositorio {
  obtenerUsuarios: () => Promise<Usuario[]>;
  obtenerEquipos: () => Promise<Equipo[]>;
  obtenerActividades: () => Promise<Actividad[]>;
  obtenerCantidadTerritoriosPorUsuario: (usuarioId: string) => Promise<number>;
}

/**
 * MockRankingRepositorio
 * Implementación en memoria que agrega datos de otras fuentes
 */
export class MockRankingRepositorio implements IRankingRepositorio {
  constructor(private deps: DependenciasRankingRepositorio) {}

  async obtenerRankingUsuarios(limite: number = 100): Promise<EntradaRankingUsuario[]> {
    const usuarios = await this.deps.obtenerUsuarios();
    
    const usuariosOrdenados = [...usuarios].sort((a, b) => b.kmTotales - a.kmTotales);
    
    const rankings: EntradaRankingUsuario[] = await Promise.all(
      usuariosOrdenados.slice(0, limite).map(async (usuario, indice) => ({
        posicion: indice + 1,
        usuarioId: usuario.id,
        nombreUsuario: usuario.nombreUsuario,
        equipo: usuario.equipo,
        kmTotales: usuario.kmTotales,
        territoriosControlados: await this.deps.obtenerCantidadTerritoriosPorUsuario(usuario.id),
      }))
    );
    
    return rankings;
  }

  async obtenerRankingEquipos(): Promise<EntradaRankingEquipo[]> {
    const equipos = await this.deps.obtenerEquipos();
    
    const equiposOrdenados = [...equipos].sort((a, b) => {
      if (b.territoriosControlados !== a.territoriosControlados) {
        return b.territoriosControlados - a.territoriosControlados;
      }
      return b.kmTotales - a.kmTotales;
    });
    
    return equiposOrdenados.map((equipo, indice) => ({
      posicion: indice + 1,
      equipoId: equipo.id,
      nombreEquipo: equipo.nombre,
      tipoEquipo: equipo.tipo,
      color: equipo.color,
      kmTotales: equipo.kmTotales,
      territoriosControlados: equipo.territoriosControlados,
      cantidadMiembros: equipo.cantidadMiembros,
    }));
  }

  async obtenerRankingSemanal(limite: number = 100): Promise<EntradaRankingPeriodo[]> {
    const ahora = new Date();
    const inicioSemana = new Date(ahora);
    inicioSemana.setDate(ahora.getDate() - ahora.getDay());
    inicioSemana.setHours(0, 0, 0, 0);
    
    return this.obtenerRankingPeriodo(inicioSemana, ahora, limite);
  }

  async obtenerRankingMensual(limite: number = 100): Promise<EntradaRankingPeriodo[]> {
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    
    return this.obtenerRankingPeriodo(inicioMes, ahora, limite);
  }

  private async obtenerRankingPeriodo(
    fechaInicio: Date,
    fechaFin: Date,
    limite: number
  ): Promise<EntradaRankingPeriodo[]> {
    const actividades = await this.deps.obtenerActividades();
    const usuarios = await this.deps.obtenerUsuarios();
    
    const actividadesPeriodo = actividades.filter(
      a => a.fechaCreacion >= fechaInicio && a.fechaCreacion <= fechaFin
    );
    
    const estadisticasUsuario = new Map<string, { km: number; cantidad: number }>();
    
    for (const actividad of actividadesPeriodo) {
      const actual = estadisticasUsuario.get(actividad.usuarioId) || { km: 0, cantidad: 0 };
      estadisticasUsuario.set(actividad.usuarioId, {
        km: actual.km + actividad.distanciaKm,
        cantidad: actual.cantidad + 1,
      });
    }
    
    const entradas: Array<{ usuarioId: string; km: number; cantidad: number }> = [];
    estadisticasUsuario.forEach((stats, usuarioId) => {
      entradas.push({ usuarioId, ...stats });
    });
    
    entradas.sort((a, b) => b.km - a.km);
    
    const rankings: EntradaRankingPeriodo[] = entradas.slice(0, limite).map((entrada, indice) => {
      const usuario = usuarios.find(u => u.id === entrada.usuarioId);
      return {
        posicion: indice + 1,
        usuarioId: entrada.usuarioId,
        nombreUsuario: usuario?.nombreUsuario || 'Desconocido',
        equipo: usuario?.equipo || TipoEquipo.ROJO,
        kmPeriodo: entrada.km,
        cantidadActividades: entrada.cantidad,
      };
    });
    
    return rankings;
  }
}

