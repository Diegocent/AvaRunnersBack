import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const EQUIPO_ROJO_ID = '11111111-1111-1111-1111-111111111111';
const EQUIPO_BLANCO_ID = '22222222-2222-2222-2222-222222222222';
const EQUIPO_AZUL_ID = '33333333-3333-3333-3333-333333333333';

async function main() {
  console.log('🌱 Iniciando seed de AvaRunners...');

  // 1. Equipos (mismos IDs que database/init-simple.sql)
  await prisma.equipo.upsert({
    where: { id: EQUIPO_ROJO_ID },
    create: {
      id: EQUIPO_ROJO_ID,
      nombre: 'Equipo Rojo',
      descripcion: 'Equipo de corredores apasionados por el color rojo. Velocidad y energía en cada kilómetro.',
      tipo: 'ROJO',
      color: '#FF4444',
    },
    update: { descripcion: 'Equipo de corredores apasionados por el color rojo. Velocidad y energía en cada kilómetro.' },
  });
  await prisma.equipo.upsert({
    where: { id: EQUIPO_BLANCO_ID },
    create: {
      id: EQUIPO_BLANCO_ID,
      nombre: 'Equipo Blanco',
      descripcion: 'Equipo neutro y versátil. Disciplina y resistencia para alcanzar tus metas.',
      tipo: 'BLANCO',
      color: '#FFFFFF',
    },
    update: { descripcion: 'Equipo neutro y versátil. Disciplina y resistencia para alcanzar tus metas.' },
  });
  await prisma.equipo.upsert({
    where: { id: EQUIPO_AZUL_ID },
    create: {
      id: EQUIPO_AZUL_ID,
      nombre: 'Equipo Azul',
      descripcion: 'Equipo de corredores tranquilos y estratégicos. Calma y precisión en cada carrera.',
      tipo: 'AZUL',
      color: '#4444FF',
    },
    update: { descripcion: 'Equipo de corredores tranquilos y estratégicos. Calma y precisión en cada carrera.' },
  });
  console.log('✅ Equipos creados');

  // 2. Territorios de Paraguay
  const territorios = [
    { id: 'py-asu-001', nombre: 'Plaza de Armas', descripcion: 'Centro histórico de Asunción', ciudad: 'Asunción', departamento: 'Central', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-57.637, -25.2825], [-57.635, -25.2825], [-57.635, -25.2805], [-57.637, -25.2805], [-57.637, -25.2825]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.636, -25.2815] }, minLat: -25.2825, maxLat: -25.2805, minLng: -57.637, maxLng: -57.635 },
    { id: 'py-asu-002', nombre: 'Costanera de Asunción', descripcion: 'Paseo costero junto al río Paraguay', ciudad: 'Asunción', departamento: 'Central', dificultad: 2, puntos: 20, geometria: { tipo: 'Polygon', coordenadas: [[[-57.65, -25.278], [-57.64, -25.278], [-57.64, -25.272], [-57.65, -25.272], [-57.65, -25.278]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.645, -25.275] }, minLat: -25.278, maxLat: -25.272, minLng: -57.65, maxLng: -57.64 },
    { id: 'py-asu-003', nombre: 'Shopping del Sol', descripcion: 'Principal centro comercial de Asunción', ciudad: 'Asunción', departamento: 'Central', dificultad: 2, puntos: 20, geometria: { tipo: 'Polygon', coordenadas: [[[-57.578, -25.297], [-57.572, -25.297], [-57.572, -25.292], [-57.578, -25.292], [-57.578, -25.297]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.575, -25.2945] }, minLat: -25.297, maxLat: -25.292, minLng: -57.578, maxLng: -57.572 },
    { id: 'py-asu-004', nombre: 'Jardín Botánico', descripcion: 'Reserva natural y zoológico de Asunción', ciudad: 'Asunción', departamento: 'Central', dificultad: 4, puntos: 40, geometria: { tipo: 'Polygon', coordenadas: [[[-57.59, -25.24], [-57.575, -25.24], [-57.575, -25.225], [-57.59, -25.225], [-57.59, -25.24]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.5825, -25.2325] }, minLat: -25.24, maxLat: -25.225, minLng: -57.59, maxLng: -57.575 },
    { id: 'py-asu-005', nombre: 'Paseo Carmelitas', descripcion: 'Zona gastronómica y de entretenimiento', ciudad: 'Asunción', departamento: 'Central', dificultad: 2, puntos: 20, geometria: { tipo: 'Polygon', coordenadas: [[[-57.597, -25.29], [-57.591, -25.29], [-57.591, -25.285], [-57.597, -25.285], [-57.597, -25.29]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.594, -25.2875] }, minLat: -25.29, maxLat: -25.285, minLng: -57.597, maxLng: -57.591 },
    { id: 'py-asu-006', nombre: 'Estadio Defensores del Chaco', descripcion: 'Principal estadio de fútbol de Paraguay', ciudad: 'Asunción', departamento: 'Central', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-57.612, -25.268], [-57.605, -25.268], [-57.605, -25.262], [-57.612, -25.262], [-57.612, -25.268]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.6085, -25.265] }, minLat: -25.268, maxLat: -25.262, minLng: -57.612, maxLng: -57.605 },
    { id: 'py-luq-001', nombre: 'Parque Ñu Guazú', descripcion: 'Gran parque urbano con senderos para correr', ciudad: 'Luque', departamento: 'Central', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-57.49, -25.27], [-57.48, -25.27], [-57.48, -25.26], [-57.49, -25.26], [-57.49, -25.27]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.485, -25.265] }, minLat: -25.27, maxLat: -25.26, minLng: -57.49, maxLng: -57.48 },
    { id: 'py-luq-002', nombre: 'Aeropuerto Silvio Pettirossi', descripcion: 'Zona del aeropuerto internacional', ciudad: 'Luque', departamento: 'Central', dificultad: 4, puntos: 40, geometria: { tipo: 'Polygon', coordenadas: [[[-57.52, -25.245], [-57.505, -25.245], [-57.505, -25.235], [-57.52, -25.235], [-57.52, -25.245]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.5125, -25.24] }, minLat: -25.245, maxLat: -25.235, minLng: -57.52, maxLng: -57.505 },
    { id: 'py-lam-001', nombre: 'Cerro Lambaré', descripcion: 'Mirador histórico con vista panorámica', ciudad: 'Lambaré', departamento: 'Central', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-57.623, -25.348], [-57.617, -25.348], [-57.617, -25.342], [-57.623, -25.342], [-57.623, -25.348]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.62, -25.345] }, minLat: -25.348, maxLat: -25.342, minLng: -57.623, maxLng: -57.617 },
    { id: 'py-slo-001', nombre: 'Universidad Nacional de Asunción', descripcion: 'Campus universitario', ciudad: 'San Lorenzo', departamento: 'Central', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-57.535, -25.335], [-57.525, -25.335], [-57.525, -25.325], [-57.535, -25.325], [-57.535, -25.335]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-57.53, -25.33] }, minLat: -25.335, maxLat: -25.325, minLng: -57.535, maxLng: -57.525 },
    { id: 'py-enc-001', nombre: 'Costanera de Encarnación', descripcion: 'Paseo costero junto al río Paraná', ciudad: 'Encarnación', departamento: 'Itapúa', dificultad: 4, puntos: 40, geometria: { tipo: 'Polygon', coordenadas: [[[-55.87, -27.34], [-55.86, -27.34], [-55.86, -27.33], [-55.87, -27.33], [-55.87, -27.34]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-55.865, -27.335] }, minLat: -27.34, maxLat: -27.33, minLng: -55.87, maxLng: -55.86 },
    { id: 'py-enc-002', nombre: 'Playa San José', descripcion: 'Principal playa de Encarnación', ciudad: 'Encarnación', departamento: 'Itapúa', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-55.855, -27.335], [-55.845, -27.335], [-55.845, -27.325], [-55.855, -27.325], [-55.855, -27.335]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-55.85, -27.33] }, minLat: -27.335, maxLat: -27.325, minLng: -55.855, maxLng: -55.845 },
    { id: 'py-cde-001', nombre: 'Shopping Paris', descripcion: 'Centro comercial en Ciudad del Este', ciudad: 'Ciudad del Este', departamento: 'Alto Paraná', dificultad: 3, puntos: 30, geometria: { tipo: 'Polygon', coordenadas: [[[-54.62, -25.515], [-54.61, -25.515], [-54.61, -25.505], [-54.62, -25.505], [-54.62, -25.515]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-54.615, -25.51] }, minLat: -25.515, maxLat: -25.505, minLng: -54.62, maxLng: -54.61 },
    { id: 'py-cde-002', nombre: 'Puente de la Amistad', descripcion: 'Zona del puente internacional Paraguay-Brasil', ciudad: 'Ciudad del Este', departamento: 'Alto Paraná', dificultad: 4, puntos: 40, geometria: { tipo: 'Polygon', coordenadas: [[[-54.59, -25.51], [-54.58, -25.51], [-54.58, -25.5], [-54.59, -25.5], [-54.59, -25.51]]] }, puntoCentral: { tipo: 'Point', coordenadas: [-54.585, -25.505] }, minLat: -25.51, maxLat: -25.5, minLng: -54.59, maxLng: -54.58 },
  ];

  for (const t of territorios) {
    await prisma.territorio.upsert({
      where: { id: t.id },
      create: {
        id: t.id,
        nombre: t.nombre,
        descripcion: t.descripcion,
        geometria: t.geometria,
        puntoCentral: t.puntoCentral,
        minLat: t.minLat,
        maxLat: t.maxLat,
        minLng: t.minLng,
        maxLng: t.maxLng,
        ciudad: t.ciudad,
        departamento: t.departamento,
        dificultad: t.dificultad,
        puntos: t.puntos,
      },
      update: {},
    });
  }
  console.log('✅ Territorios creados:', territorios.length);

  // 3. Usuarios de prueba (contraseña: Prueba123) - URLs de avatar tipo Cloudinary
  const hash = await bcrypt.hash('Prueba123', 10);
  const usuariosPrueba = [
    {
      nombreUsuario: 'Tijey',
      email: 'tijey@avarunners.com',
      equipoId: EQUIPO_ROJO_ID,
      tipoEquipo: 'ROJO' as const,
      urlAvatar: 'https://res.cloudinary.com/avarunners/image/upload/v1/avatars/tijey_runner.png',
    },
    {
      nombreUsuario: 'Juan',
      email: 'juan@avarunners.com',
      equipoId: EQUIPO_BLANCO_ID,
      tipoEquipo: 'BLANCO' as const,
      urlAvatar: 'https://res.cloudinary.com/avarunners/image/upload/v1/avatars/juan_corredor.jpg',
    },
  ];
  for (const u of usuariosPrueba) {
    await prisma.usuario.upsert({
      where: { email: u.email },
      create: {
        nombreUsuario: u.nombreUsuario,
        email: u.email,
        contrasenaHash: hash,
        equipoId: u.equipoId,
        tipoEquipo: u.tipoEquipo,
        urlAvatar: u.urlAvatar,
      },
      update: { urlAvatar: u.urlAvatar },
    });
  }
  console.log('✅ Usuarios de prueba creados (email: tijey@avarunners.com / juan@avarunners.com, contraseña: Prueba123)');

  // Sincronizar cantidad de miembros (Prisma no ejecuta triggers de la BD)
  const countRojo = await prisma.usuario.count({ where: { equipoId: EQUIPO_ROJO_ID, activo: true } });
  const countBlanco = await prisma.usuario.count({ where: { equipoId: EQUIPO_BLANCO_ID, activo: true } });
  const countAzul = await prisma.usuario.count({ where: { equipoId: EQUIPO_AZUL_ID, activo: true } });
  await prisma.equipo.update({ where: { id: EQUIPO_ROJO_ID }, data: { cantidadMiembros: countRojo } });
  await prisma.equipo.update({ where: { id: EQUIPO_BLANCO_ID }, data: { cantidadMiembros: countBlanco } });
  await prisma.equipo.update({ where: { id: EQUIPO_AZUL_ID }, data: { cantidadMiembros: countAzul } });

  console.log('🎉 Seed completado.');
}

main()
  .catch((e) => {
    console.error('Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
