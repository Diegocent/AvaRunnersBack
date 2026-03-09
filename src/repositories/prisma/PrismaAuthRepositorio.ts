import { PrismaClient } from '@prisma/client';
import { Usuario, RegistrarUsuarioDto, RegistrarPaso1Dto, TipoEquipo } from '../../models/Usuario';

function mapTipoEquipo(tipo: string | null): TipoEquipo | null {
  return tipo ? (tipo as TipoEquipo) : null;
}

function rowToUsuario(row: {
  id: string;
  nombreUsuario: string;
  email: string;
  contrasenaHash: string;
  urlAvatar?: string | null;
  tipoEquipo: string | null;
  kmTotales: { toNumber(): number };
  fechaCreacion: Date;
  fechaActualizacion: Date;
}): Usuario {
  return {
    id: row.id,
    nombreUsuario: row.nombreUsuario,
    email: row.email,
    contrasenaHash: row.contrasenaHash,
    urlAvatar: row.urlAvatar ?? undefined,
    equipo: mapTipoEquipo(row.tipoEquipo),
    kmTotales: Number(row.kmTotales),
    fechaCreacion: row.fechaCreacion,
    fechaActualizacion: row.fechaActualizacion,
  };
}

export interface IAuthRepositorio {
  buscarPorEmail(email: string): Promise<Usuario | null>;
  buscarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null>;
  buscarPorId(id: string): Promise<Usuario | null>;
  crear(datos: RegistrarUsuarioDto, contrasenaHash: string): Promise<Usuario>;
  crearPaso1(datos: RegistrarPaso1Dto, contrasenaHash: string): Promise<Usuario>;
  actualizarAvatar(usuarioId: string, urlAvatar: string): Promise<Usuario | null>;
  actualizarEquipo(usuarioId: string, equipoId: string, tipoEquipo: TipoEquipo): Promise<Usuario | null>;
  actualizarKmTotales(usuarioId: string, kmAAgregar: number): Promise<Usuario | null>;
  obtenerCantidadTerritoriosControlados(usuarioId: string): Promise<number>;
  obtenerRankingUsuario(usuarioId: string): Promise<number>;
  obtenerTodos(): Promise<Usuario[]>;
  obtenerTotalUsuariosActivos(): Promise<number>;
}

export class PrismaAuthRepositorio implements IAuthRepositorio {
  constructor(private prisma: PrismaClient) {}
  private get db() {
    return this.prisma as any;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const u = await this.db.usuario.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    return u ? rowToUsuario(u) : null;
  }

  async buscarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null> {
    const u = await this.db.usuario.findFirst({
      where: { nombreUsuario: { equals: nombreUsuario, mode: 'insensitive' } },
    });
    return u ? rowToUsuario(u) : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const u = await this.db.usuario.findUnique({ where: { id } });
    return u ? rowToUsuario(u) : null;
  }

  async crear(datos: RegistrarUsuarioDto, contrasenaHash: string): Promise<Usuario> {
    const equipo = await this.db.equipo.findUnique({ where: { id: datos.equipoId } });
    if (!equipo) {
      throw new Error('Equipo no encontrado');
    }
    const u = await this.db.usuario.create({
      data: {
        nombreUsuario: datos.nombreUsuario,
        email: datos.email.toLowerCase(),
        contrasenaHash,
        equipoId: equipo.id,
        tipoEquipo: equipo.tipo,
      },
    });
    return rowToUsuario(u);
  }

  async crearPaso1(datos: RegistrarPaso1Dto, contrasenaHash: string): Promise<Usuario> {
    const u = await this.db.usuario.create({
      data: {
        nombreUsuario: datos.nombreUsuario,
        email: datos.email.toLowerCase(),
        contrasenaHash,
      },
    });
    return rowToUsuario(u);
  }

  async actualizarAvatar(usuarioId: string, urlAvatar: string): Promise<Usuario | null> {
    const u = await this.db.usuario.update({
      where: { id: usuarioId },
      data: { urlAvatar },
    });
    return rowToUsuario(u);
  }

  async actualizarEquipo(usuarioId: string, equipoId: string, tipoEquipo: TipoEquipo): Promise<Usuario | null> {
    const u = await this.db.usuario.update({
      where: { id: usuarioId },
      data: {
        equipoId,
        tipoEquipo: tipoEquipo as any,
      },
    });
    return rowToUsuario(u);
  }

  async actualizarKmTotales(usuarioId: string, kmAAgregar: number): Promise<Usuario | null> {
    const u = await this.db.usuario.update({
      where: { id: usuarioId },
      data: {
        kmTotales: { increment: kmAAgregar },
      },
    });
    return rowToUsuario(u);
  }

  async obtenerCantidadTerritoriosControlados(usuarioId: string): Promise<number> {
    return this.db.territorio.count({
      where: { ultimoConquistadorId: usuarioId },
    });
  }

  async obtenerRankingUsuario(usuarioId: string): Promise<number> {
    const usuario = await this.db.usuario.findUnique({
      where: { id: usuarioId },
      select: { kmTotales: true },
    });
    if (!usuario) return 0;
    const mayores = await this.db.usuario.count({
      where: {
        activo: true,
        kmTotales: { gt: usuario.kmTotales },
      },
    });
    return mayores + 1;
  }

  async obtenerTodos(): Promise<Usuario[]> {
    const list = await this.db.usuario.findMany({
      where: { activo: true },
    });
    return list.map(rowToUsuario);
  }

  async obtenerTotalUsuariosActivos(): Promise<number> {
    return this.db.usuario.count({
      where: { activo: true },
    });
  }
}
