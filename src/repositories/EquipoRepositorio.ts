import { Equipo, EstadisticasEquipo } from '../models/Equipo';
import { TipoEquipo } from '../models/Usuario';

/**
 * IEquipoRepositorio - Interfaz
 * Define el contrato para acceso a datos de equipos
 */
export interface IEquipoRepositorio {
  obtenerTodos(): Promise<Equipo[]>;
  buscarPorId(id: string): Promise<Equipo | null>;
  buscarPorTipo(tipo: TipoEquipo): Promise<Equipo | null>;
  actualizarEstadisticas(equipoId: string, kmAAgregar: number, cambioTerritorios: number): Promise<Equipo | null>;
  incrementarCantidadMiembros(equipoId: string): Promise<void>;
}

/** IDs fijos de equipos (alineados con Prisma seed y init-simple.sql). Solo ROJO, BLANCO, AZUL. */
const EQUIPO_ROJO_ID = '11111111-1111-1111-1111-111111111111';
const EQUIPO_BLANCO_ID = '22222222-2222-2222-2222-222222222222';
const EQUIPO_AZUL_ID = '33333333-3333-3333-3333-333333333333';

/**
 * MockEquipoRepositorio
 * Implementación en memoria con equipos predefinidos (solo ROJO, BLANCO, AZUL)
 */
export class MockEquipoRepositorio implements IEquipoRepositorio {
  private equipos: Equipo[] = [
    {
      id: EQUIPO_ROJO_ID,
      nombre: 'Equipo Rojo',
      descripcion: 'Equipo de corredores apasionados por el color rojo. Velocidad y energía en cada kilómetro.',
      tipo: TipoEquipo.ROJO,
      color: '#FF4444',
      kmTotales: 0,
      territoriosControlados: 0,
      cantidadMiembros: 0,
      fechaCreacion: new Date(),
    },
    {
      id: EQUIPO_BLANCO_ID,
      nombre: 'Equipo Blanco',
      descripcion: 'Equipo neutro y versátil. Disciplina y resistencia para alcanzar tus metas.',
      tipo: TipoEquipo.BLANCO,
      color: '#FFFFFF',
      kmTotales: 0,
      territoriosControlados: 0,
      cantidadMiembros: 0,
      fechaCreacion: new Date(),
    },
    {
      id: EQUIPO_AZUL_ID,
      nombre: 'Equipo Azul',
      descripcion: 'Equipo de corredores tranquilos y estratégicos. Calma y precisión en cada carrera.',
      tipo: TipoEquipo.AZUL,
      color: '#4444FF',
      kmTotales: 0,
      territoriosControlados: 0,
      cantidadMiembros: 0,
      fechaCreacion: new Date(),
    },
  ];

  async obtenerTodos(): Promise<Equipo[]> {
    return this.equipos;
  }

  async buscarPorId(id: string): Promise<Equipo | null> {
    const equipo = this.equipos.find(e => e.id === id);
    return equipo || null;
  }

  async buscarPorTipo(tipo: TipoEquipo): Promise<Equipo | null> {
    const equipo = this.equipos.find(e => e.tipo === tipo);
    return equipo || null;
  }

  async actualizarEstadisticas(equipoId: string, kmAAgregar: number, cambioTerritorios: number): Promise<Equipo | null> {
    const indice = this.equipos.findIndex(e => e.id === equipoId);
    if (indice === -1) return null;

    this.equipos[indice].kmTotales += kmAAgregar;
    this.equipos[indice].territoriosControlados += cambioTerritorios;
    return this.equipos[indice];
  }

  async incrementarCantidadMiembros(equipoId: string): Promise<void> {
    const indice = this.equipos.findIndex(e => e.id === equipoId);
    if (indice !== -1) {
      this.equipos[indice].cantidadMiembros++;
    }
  }
}

