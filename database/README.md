# 🗄️ AvaRunners - Base de Datos Paraguay

Scripts de inicialización para la base de datos PostgreSQL de AvaRunners.

## 📁 Archivos

| Archivo | Descripción |
|---------|-------------|
| `init.sql` | Script completo con **PostGIS** (operaciones geoespaciales avanzadas) |
| `init-simple.sql` | Versión **sin PostGIS** (usa JSONB para geometrías) - **Recomendado para Neon** |
| `migrate-registro-pasos.sql` | Migración para BD existentes: url_avatar, descripcion equipos, equipo opcional |
| `drop-all.sql` | Script para eliminar todas las tablas (reset) |
| `env.example` | Variables de entorno de ejemplo |

## 🚀 Instalación

### Opción 1: Con PostGIS (Recomendado para producción)

```bash
# 1. Crear la base de datos
createdb avarunners

# 2. Ejecutar el script
psql -d avarunners -f database/init.sql
```

### Opción 2: Sin PostGIS (Recomendado para Neon)

```bash
# 1. Crear la base de datos
createdb avarunners

# 2. Ejecutar el script simplificado
psql -d avarunners -f database/init-simple.sql
```

### Usando Neon (PostgreSQL en la nube)

1. Ve a tu proyecto en Neon Dashboard
2. Abre el SQL Editor
3. Copia y pega el contenido de `init-simple.sql`
4. Ejecuta el script

## 📊 Estructura de Tablas

```
┌─────────────────┐     ┌─────────────────┐
│     equipos     │     │    usuarios     │
├─────────────────┤     ├─────────────────┤
│ id (PK)         │◄────│ equipo_id (FK)  │
│ nombre          │     │ id (PK)         │
│ tipo (ENUM)     │     │ nombre_usuario  │
│ color           │     │ email           │
│ km_totales      │     │ contrasena_hash │
│ territorios_    │     │ tipo_equipo     │
│   controlados   │     │ km_totales      │
│ cantidad_       │     │ activo          │
│   miembros      │     └────────┬────────┘
└─────────────────┘              │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  territorios    │     │  actividades    │     │  desafios_vs    │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id (PK)         │◄────│ territorio_id   │     │ id (PK)         │
│ nombre          │     │ id (PK)         │     │ retador_id      │
│ geometria       │     │ usuario_id (FK) │     │ oponente_id     │
│ estado          │     │ distancia_km    │     │ territorio_id   │
│ controlado_por  │     │ intento_        │     │ distancia_      │
│ ultimo_         │     │   conquista     │     │   requerida     │
│   conquistador  │     │ conquista_      │     │ ganador_id      │
│ ciudad          │     │   exitosa       │     │ estado          │
│ departamento    │     │ fecha_creacion  │     │ fecha_completado│
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## 🗺️ Territorios de Paraguay

El script incluye **15 territorios** en las principales ciudades:

### Asunción (6 territorios)
- Plaza de Armas
- Costanera de Asunción
- Shopping del Sol
- Jardín Botánico
- Paseo Carmelitas
- Estadio Defensores del Chaco

### Luque (2 territorios)
- Parque Ñu Guazú
- Aeropuerto Silvio Pettirossi

### Lambaré (1 territorio)
- Cerro Lambaré

### San Lorenzo (1 territorio)
- Universidad Nacional de Asunción

### Encarnación (2 territorios)
- Costanera de Encarnación
- Playa San José

### Ciudad del Este (2 territorios)
- Shopping Paris
- Puente de la Amistad

## 🎯 Vistas SQL para Rankings

```sql
-- Ranking de usuarios por km
SELECT * FROM ranking_usuarios LIMIT 10;

-- Ranking de equipos
SELECT * FROM ranking_equipos;

-- Ranking semanal
SELECT * FROM ranking_semanal LIMIT 10;
```

## 🔧 Variables de Entorno

Copia `env.example` a `.env` en la raíz del proyecto:

```env
DATABASE_URL=postgresql://usuario:password@localhost:5432/avarunners
JWT_SECRET=tu-clave-secreta
```

**Importante:** Para registrar usuarios (por `equipoId`), los equipos deben existir en la BD. El script `init-simple.sql` ya inserta los 3 equipos. Con Prisma, ejecuta `npm run db:seed` después de `db:push` para crear equipos y datos iniciales.

## 🔄 Reset de Base de Datos

```bash
psql -d avarunners -f database/drop-all.sql
psql -d avarunners -f database/init-simple.sql
```

## 📦 Migración (BD existente)

Si ya tenías la BD creada y quieres soporte para registro en 3 pasos (url_avatar, equipo opcional):

```bash
psql -d avarunners -f database/migrate-registro-pasos.sql
```

## 📝 Nomenclatura en Español

Todas las tablas y campos usan nombres en español:

| Concepto | Nombre en BD |
|----------|--------------|
| Usuario | `usuarios` |
| Equipo | `equipos` |
| Territorio | `territorios` |
| Actividad | `actividades` |
| Desafío VS | `desafios_vs` |
| Historial | `historial_territorios` |
