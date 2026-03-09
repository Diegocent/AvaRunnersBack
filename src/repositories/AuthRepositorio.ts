import { Usuario, RegistrarUsuarioDto, RegistrarPaso1Dto, TipoEquipo } from '../models/Usuario';

/**
 * IAuthRepositorio - Interfaz
 * Define el contrato para acceso a datos de autenticación
 */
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

/**
 * MockAuthRepositorio
 * Implementación en memoria de IAuthRepositorio
 */
export class MockAuthRepositorio implements IAuthRepositorio {
  private usuarios: Usuario[] = [];

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const usuario = this.usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
    return usuario || null;
  }

  async buscarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null> {
    const usuario = this.usuarios.find(u => u.nombreUsuario.toLowerCase() === nombreUsuario.toLowerCase());
    return usuario || null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const usuario = this.usuarios.find(u => u.id === id);
    return usuario || null;
  }

  async crear(datos: RegistrarUsuarioDto, contrasenaHash: string): Promise<Usuario> {
    const nuevoUsuario: Usuario = {
      id: Math.random().toString(36).substr(2, 9),
      nombreUsuario: datos.nombreUsuario,
      email: datos.email.toLowerCase(),
      contrasenaHash,
      equipo: datos.equipo ?? null,
      kmTotales: 0,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    };
    this.usuarios.push(nuevoUsuario);
    return nuevoUsuario;
  }

  async crearPaso1(datos: RegistrarPaso1Dto, contrasenaHash: string): Promise<Usuario> {
    const nuevoUsuario: Usuario = {
      id: Math.random().toString(36).substr(2, 9),
      nombreUsuario: datos.nombreUsuario,
      email: datos.email.toLowerCase(),
      contrasenaHash,
      equipo: null,
      kmTotales: 0,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    };
    this.usuarios.push(nuevoUsuario);
    return nuevoUsuario;
  }

  async actualizarAvatar(usuarioId: string, urlAvatar: string): Promise<Usuario | null> {
    const indice = this.usuarios.findIndex(u => u.id === usuarioId);
    if (indice === -1) return null;
    (this.usuarios[indice] as any).urlAvatar = urlAvatar;
    this.usuarios[indice].fechaActualizacion = new Date();
    return this.usuarios[indice];
  }

  async actualizarEquipo(usuarioId: string, equipoId: string, tipoEquipo: TipoEquipo): Promise<Usuario | null> {
    const indice = this.usuarios.findIndex(u => u.id === usuarioId);
    if (indice === -1) return null;
    this.usuarios[indice].equipo = tipoEquipo;
    (this.usuarios[indice] as any).equipoId = equipoId;
    this.usuarios[indice].fechaActualizacion = new Date();
    return this.usuarios[indice];
  }

  async actualizarKmTotales(usuarioId: string, kmAAgregar: number): Promise<Usuario | null> {
    const indice = this.usuarios.findIndex(u => u.id === usuarioId);
    if (indice === -1) return null;

    this.usuarios[indice].kmTotales += kmAAgregar;
    this.usuarios[indice].fechaActualizacion = new Date();
    return this.usuarios[indice];
  }

  async obtenerCantidadTerritoriosControlados(usuarioId: string): Promise<number> {
    return 0;
  }

  async obtenerRankingUsuario(usuarioId: string): Promise<number> {
    const usuario = this.usuarios.find(u => u.id === usuarioId);
    if (!usuario) return 0;

    const usuariosOrdenados = [...this.usuarios].sort((a, b) => b.kmTotales - a.kmTotales);
    const posicion = usuariosOrdenados.findIndex(u => u.id === usuarioId);
    return posicion + 1;
  }

  async obtenerTodos(): Promise<Usuario[]> {
    return this.usuarios;
  }

  async obtenerTotalUsuariosActivos(): Promise<number> {
    return this.usuarios.length;
  }
}

