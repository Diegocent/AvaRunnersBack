import { PrismaClient } from '@prisma/client';
import {
  EntradaRankingUsuario,
  EntradaRankingEquipo,
  EntradaRankingPeriodo,
} from '../../models/Ranking';
import { TipoEquipo } from '../../models/Usuario';
import { IRankingRepositorio } from '../RankingRepositorio';

type UsuarioRankingRow = { id: string; nombreUsuario: string; tipoEquipo: string; kmTotales: unknown; _count: { territoriosConquistados: number } };
type EquipoRankingRow = { id: string; nombre: string; tipo: string; color: string; kmTotales: unknown; territoriosControlados: number; cantidadMiembros: number };
type UsuarioPeriodoRow = { id: string; nombreUsuario: string; tipoEquipo: string };

export class PrismaRankingRepositorio implements IRankingRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async obtenerRankingUsuarios(limite: number = 100): Promise<EntradaRankingUsuario[]> {
    const usuarios = await this.db.usuario.findMany({
      where: { activo: true },
      orderBy: { kmTotales: 'desc' },
      take: limite,
      select: {
        id: true,
        nombreUsuario: true,
        tipoEquipo: true,
        kmTotales: true,
        _count: {
          select: {
            territoriosConquistados: true,
          },
        },
      },
    }) as UsuarioRankingRow[];
    return usuarios.map((u: UsuarioRankingRow, i: number) => ({
      posicion: i + 1,
      usuarioId: u.id,
      nombreUsuario: u.nombreUsuario,
      equipo: (u.tipoEquipo as TipoEquipo) ?? null,
      kmTotales: Number(u.kmTotales),
      territoriosControlados: u._count.territoriosConquistados,
    }));
  }

  async obtenerRankingEquipos(): Promise<EntradaRankingEquipo[]> {
    const equipos = await this.db.equipo.findMany({
      orderBy: [{ territoriosControlados: 'desc' }, { kmTotales: 'desc' }],
      select: {
        id: true,
        nombre: true,
        tipo: true,
        color: true,
        kmTotales: true,
        territoriosControlados: true,
        cantidadMiembros: true,
      },
    }) as EquipoRankingRow[];
    return equipos.map((e: EquipoRankingRow, i: number) => ({
      posicion: i + 1,
      equipoId: e.id,
      nombreEquipo: e.nombre,
      tipoEquipo: e.tipo as TipoEquipo,
      color: e.color,
      kmTotales: Number(e.kmTotales),
      territoriosControlados: e.territoriosControlados,
      cantidadMiembros: e.cantidadMiembros,
    }));
  }

  private async obtenerRankingPeriodo(
    fechaInicio: Date,
    fechaFin: Date,
    limite: number
  ): Promise<EntradaRankingPeriodo[]> {
    const actividades = await this.db.actividad.findMany({
      where: {
        fechaCreacion: { gte: fechaInicio, lte: fechaFin },
      },
      select: { usuarioId: true, distanciaKm: true },
    });
    const mapKm = new Map<string, { km: number; cantidad: number }>();
    for (const a of actividades) {
      const prev = mapKm.get(a.usuarioId) ?? { km: 0, cantidad: 0 };
      mapKm.set(a.usuarioId, {
        km: prev.km + Number(a.distanciaKm),
        cantidad: prev.cantidad + 1,
      });
    }
    const sorted = [...mapKm.entries()]
      .sort((a, b) => b[1].km - a[1].km)
      .slice(0, limite);

    const userIds = sorted.map(([id]) => id);
    const usuarios = await this.db.usuario.findMany({
      where: { id: { in: userIds }, activo: true },
      select: { id: true, nombreUsuario: true, tipoEquipo: true },
    }) as UsuarioPeriodoRow[];
    const userMap = new Map<string, UsuarioPeriodoRow>(usuarios.map((u: UsuarioPeriodoRow) => [u.id, u]));

    return sorted.map(([usuarioId, stats]: [string, { km: number; cantidad: number }], i: number) => {
      const u = userMap.get(usuarioId);
      return {
        posicion: i + 1,
        usuarioId,
        nombreUsuario: u?.nombreUsuario ?? 'Desconocido',
        equipo: (u?.tipoEquipo as TipoEquipo) ?? null,
        kmPeriodo: stats.km,
        cantidadActividades: stats.cantidad,
      };
    });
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
}
