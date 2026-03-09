/**
 * Punto único de creación de repositorios.
 * Si DATABASE_URL está definida, usa Prisma (PostgreSQL).
 * Si no, usa implementaciones Mock en memoria.
 */
import { env } from '../config/env';
import { prisma } from '../lib/prisma';

import { IAuthRepositorio, MockAuthRepositorio } from './AuthRepositorio';
import { PrismaAuthRepositorio } from './prisma/PrismaAuthRepositorio';

import { IEquipoRepositorio, MockEquipoRepositorio } from './EquipoRepositorio';
import { PrismaEquipoRepositorio } from './prisma/PrismaEquipoRepositorio';

import { ITerritorioRepositorio, MockTerritorioRepositorio } from './TerritorioRepositorio';
import { PrismaTerritorioRepositorio } from './prisma/PrismaTerritorioRepositorio';

import { IActividadRepositorio, MockActividadRepositorio } from './ActividadRepositorio';
import { PrismaActividadRepositorio } from './prisma/PrismaActividadRepositorio';

import { IDesafioVsRepositorio, MockDesafioVsRepositorio } from './DesafioVsRepositorio';
import { PrismaDesafioVsRepositorio } from './prisma/PrismaDesafioVsRepositorio';

import { IRankingRepositorio, MockRankingRepositorio, DependenciasRankingRepositorio } from './RankingRepositorio';
import { PrismaRankingRepositorio } from './prisma/PrismaRankingRepositorio';

const usePrisma = Boolean(env.databaseUrl?.trim());

export const authRepositorio: IAuthRepositorio = usePrisma
  ? new PrismaAuthRepositorio(prisma)
  : new MockAuthRepositorio();

export const equipoRepositorio: IEquipoRepositorio = usePrisma
  ? new PrismaEquipoRepositorio(prisma)
  : new MockEquipoRepositorio();

export const territorioRepositorio: ITerritorioRepositorio = usePrisma
  ? new PrismaTerritorioRepositorio(prisma)
  : new MockTerritorioRepositorio();

export const actividadRepositorio: IActividadRepositorio = usePrisma
  ? new PrismaActividadRepositorio(prisma)
  : new MockActividadRepositorio();

export const desafioVsRepositorio: IDesafioVsRepositorio = usePrisma
  ? new PrismaDesafioVsRepositorio(prisma)
  : new MockDesafioVsRepositorio();

const dependenciasRanking: DependenciasRankingRepositorio = {
  obtenerUsuarios: () => authRepositorio.obtenerTodos(),
  obtenerEquipos: () => equipoRepositorio.obtenerTodos(),
  obtenerActividades: () => actividadRepositorio.obtenerTodos(),
  obtenerCantidadTerritoriosPorUsuario: (usuarioId: string) =>
    territorioRepositorio.obtenerControladosPorUsuario(usuarioId).then(t => t.length),
};

export const rankingRepositorio: IRankingRepositorio = usePrisma
  ? new PrismaRankingRepositorio(prisma)
  : new MockRankingRepositorio(dependenciasRanking);

export const useDatabase = usePrisma;
