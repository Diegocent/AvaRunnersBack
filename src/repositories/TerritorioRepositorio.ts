import { Territorio, EstadoTerritorio, CrearTerritorioDto, GeometriaGeoJson } from '../models/Territorio';

/**
 * ITerritorioRepositorio - Interfaz
 * Define el contrato para acceso a datos de territorios
 */
export interface ITerritorioRepositorio {
  obtenerTodos(): Promise<Territorio[]>;
  buscarPorId(id: string): Promise<Territorio | null>;
  crear(datos: CrearTerritorioDto): Promise<Territorio>;
  conquistar(territorioId: string, equipoId: string, usuarioId: string): Promise<Territorio | null>;
  obtenerControladosPorEquipo(equipoId: string): Promise<Territorio[]>;
  obtenerControladosPorUsuario(usuarioId: string): Promise<Territorio[]>;
  contarPorEquipo(equipoId: string): Promise<number>;
}

/**
 * MockTerritorioRepositorio
 * Implementación en memoria con territorios de Paraguay
 */
export class MockTerritorioRepositorio implements ITerritorioRepositorio {
  private territorios: Territorio[] = [
    {
      id: 'territorio-1',
      nombre: 'Plaza de Armas',
      descripcion: 'Centro histórico de Asunción',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.6363, -25.2819], [-57.6353, -25.2819], [-57.6353, -25.2809], [-57.6363, -25.2809], [-57.6363, -25.2819]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-2',
      nombre: 'Costanera de Asunción',
      descripcion: 'Paseo costero junto al río Paraguay',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.6450, -25.2750], [-57.6400, -25.2750], [-57.6400, -25.2700], [-57.6450, -25.2700], [-57.6450, -25.2750]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-3',
      nombre: 'Shopping del Sol',
      descripcion: 'Zona comercial de Asunción',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.5750, -25.2950], [-57.5700, -25.2950], [-57.5700, -25.2900], [-57.5750, -25.2900], [-57.5750, -25.2950]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-4',
      nombre: 'Parque Ñu Guazú',
      descripcion: 'Gran parque urbano de Luque',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.4850, -25.2650], [-57.4800, -25.2650], [-57.4800, -25.2600], [-57.4850, -25.2600], [-57.4850, -25.2650]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-5',
      nombre: 'Cerro Lambaré',
      descripcion: 'Mirador histórico con vista a Asunción',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.6200, -25.3450], [-57.6150, -25.3450], [-57.6150, -25.3400], [-57.6200, -25.3400], [-57.6200, -25.3450]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-6',
      nombre: 'Estadio Defensores del Chaco',
      descripcion: 'Principal estadio de fútbol de Paraguay',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.6100, -25.2650], [-57.6050, -25.2650], [-57.6050, -25.2600], [-57.6100, -25.2600], [-57.6100, -25.2650]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-7',
      nombre: 'Jardín Botánico',
      descripcion: 'Reserva natural en Asunción',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.5850, -25.2350], [-57.5750, -25.2350], [-57.5750, -25.2250], [-57.5850, -25.2250], [-57.5850, -25.2350]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
    {
      id: 'territorio-8',
      nombre: 'Paseo Carmelitas',
      descripcion: 'Zona gastronómica y nocturna',
      geometria: {
        tipo: 'Polygon',
        coordenadas: [[[-57.5950, -25.2880], [-57.5900, -25.2880], [-57.5900, -25.2830], [-57.5950, -25.2830], [-57.5950, -25.2880]]],
      },
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    },
  ];

  async obtenerTodos(): Promise<Territorio[]> {
    return this.territorios;
  }

  async buscarPorId(id: string): Promise<Territorio | null> {
    const territorio = this.territorios.find(t => t.id === id);
    return territorio || null;
  }

  async crear(datos: CrearTerritorioDto): Promise<Territorio> {
    const nuevoTerritorio: Territorio = {
      id: `territorio-${Math.random().toString(36).substr(2, 9)}`,
      nombre: datos.nombre,
      descripcion: datos.descripcion,
      geometria: datos.geometria,
      estado: EstadoTerritorio.LIBRE,
      controladoPor: null,
      ultimaConquistaEn: null,
      ultimoConquistadorId: null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    };
    this.territorios.push(nuevoTerritorio);
    return nuevoTerritorio;
  }

  async conquistar(territorioId: string, equipoId: string, usuarioId: string): Promise<Territorio | null> {
    const indice = this.territorios.findIndex(t => t.id === territorioId);
    if (indice === -1) return null;

    this.territorios[indice].controladoPor = equipoId;
    this.territorios[indice].ultimoConquistadorId = usuarioId;
    this.territorios[indice].ultimaConquistaEn = new Date();
    this.territorios[indice].estado = EstadoTerritorio.CONTROLADO;
    this.territorios[indice].fechaActualizacion = new Date();

    return this.territorios[indice];
  }

  async obtenerControladosPorEquipo(equipoId: string): Promise<Territorio[]> {
    return this.territorios.filter(t => t.controladoPor === equipoId);
  }

  async obtenerControladosPorUsuario(usuarioId: string): Promise<Territorio[]> {
    return this.territorios.filter(t => t.ultimoConquistadorId === usuarioId);
  }

  async contarPorEquipo(equipoId: string): Promise<number> {
    return this.territorios.filter(t => t.controladoPor === equipoId).length;
  }
}

