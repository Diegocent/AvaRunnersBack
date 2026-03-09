import { DesafioVs, EstadoDesafioVs, CrearDesafioVsDto } from '../models/DesafioVs';

/**
 * IDesafioVsRepositorio - Interfaz
 * Define el contrato para acceso a datos de desafíos VS
 */
export interface IDesafioVsRepositorio {
  obtenerTodos(): Promise<DesafioVs[]>;
  buscarPorId(id: string): Promise<DesafioVs | null>;
  buscarPorUsuarioId(usuarioId: string): Promise<DesafioVs[]>;
  buscarPendientesPorUsuarioId(usuarioId: string): Promise<DesafioVs[]>;
  crear(retadorId: string, datos: CrearDesafioVsDto): Promise<DesafioVs>;
  actualizarDistanciaRetador(desafioId: string, distancia: number): Promise<DesafioVs | null>;
  actualizarDistanciaOponente(desafioId: string, distancia: number): Promise<DesafioVs | null>;
  completar(desafioId: string, ganadorId: string): Promise<DesafioVs | null>;
  cancelar(desafioId: string): Promise<DesafioVs | null>;
}

/**
 * MockDesafioVsRepositorio
 * Implementación en memoria de IDesafioVsRepositorio
 */
export class MockDesafioVsRepositorio implements IDesafioVsRepositorio {
  private desafios: DesafioVs[] = [];

  async obtenerTodos(): Promise<DesafioVs[]> {
    return this.desafios;
  }

  async buscarPorId(id: string): Promise<DesafioVs | null> {
    const desafio = this.desafios.find(d => d.id === id);
    return desafio || null;
  }

  async buscarPorUsuarioId(usuarioId: string): Promise<DesafioVs[]> {
    return this.desafios.filter(
      d => d.retadorId === usuarioId || d.oponenteId === usuarioId
    );
  }

  async buscarPendientesPorUsuarioId(usuarioId: string): Promise<DesafioVs[]> {
    return this.desafios.filter(
      d =>
        (d.retadorId === usuarioId || d.oponenteId === usuarioId) &&
        (d.estado === EstadoDesafioVs.PENDIENTE || d.estado === EstadoDesafioVs.EN_PROGRESO)
    );
  }

  async crear(retadorId: string, datos: CrearDesafioVsDto): Promise<DesafioVs> {
    const nuevoDesafio: DesafioVs = {
      id: Math.random().toString(36).substr(2, 9),
      retadorId,
      oponenteId: datos.oponenteId,
      territorioId: datos.territorioId,
      distanciaRequerida: datos.distanciaRequerida,
      distanciaRetador: null,
      distanciaOponente: null,
      ganadorId: null,
      estado: EstadoDesafioVs.PENDIENTE,
      fechaCreacion: new Date(),
      fechaCompletado: null,
    };
    this.desafios.push(nuevoDesafio);
    return nuevoDesafio;
  }

  async actualizarDistanciaRetador(desafioId: string, distancia: number): Promise<DesafioVs | null> {
    const indice = this.desafios.findIndex(d => d.id === desafioId);
    if (indice === -1) return null;

    this.desafios[indice].distanciaRetador = distancia;
    if (this.desafios[indice].estado === EstadoDesafioVs.PENDIENTE) {
      this.desafios[indice].estado = EstadoDesafioVs.EN_PROGRESO;
    }
    return this.desafios[indice];
  }

  async actualizarDistanciaOponente(desafioId: string, distancia: number): Promise<DesafioVs | null> {
    const indice = this.desafios.findIndex(d => d.id === desafioId);
    if (indice === -1) return null;

    this.desafios[indice].distanciaOponente = distancia;
    if (this.desafios[indice].estado === EstadoDesafioVs.PENDIENTE) {
      this.desafios[indice].estado = EstadoDesafioVs.EN_PROGRESO;
    }
    return this.desafios[indice];
  }

  async completar(desafioId: string, ganadorId: string): Promise<DesafioVs | null> {
    const indice = this.desafios.findIndex(d => d.id === desafioId);
    if (indice === -1) return null;

    this.desafios[indice].ganadorId = ganadorId;
    this.desafios[indice].estado = EstadoDesafioVs.COMPLETADO;
    this.desafios[indice].fechaCompletado = new Date();
    return this.desafios[indice];
  }

  async cancelar(desafioId: string): Promise<DesafioVs | null> {
    const indice = this.desafios.findIndex(d => d.id === desafioId);
    if (indice === -1) return null;

    this.desafios[indice].estado = EstadoDesafioVs.CANCELADO;
    return this.desafios[indice];
  }
}

