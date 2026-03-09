# Base de datos con Prisma (PostgreSQL) – Paso a paso

Este documento describe cómo tener la API de AvaRunners usando **datos reales** en una base **PostgreSQL** local: creación de la base, tablas vía ORM (Prisma) y datos de prueba (seed).

---

## Requisitos

- **Node.js** 18+ y **npm**
- **PostgreSQL** instalado y en ejecución (por ejemplo en el puerto 5432)
- Proyecto clonado y dependencias instaladas (`npm install`)

---

## 1. Crear la base de datos en PostgreSQL

Crea una base de datos vacía para AvaRunners.

### Opción A: Línea de comandos (psql)

```bash
# Conectar como superusuario (ajusta usuario si es distinto)
psql -U postgres

# Dentro de psql:
CREATE DATABASE avarunners;
\q
```

### Opción B: pgAdmin o DBeaver

1. Conecta a tu servidor PostgreSQL.
2. Crea una nueva base de datos llamada `avarunners`.

---

## 2. Configurar la URL de conexión

En la **raíz del proyecto** crea o edita el archivo `.env` (no lo subas a Git).

Copia desde `.env.template` si existe y define al menos:

```env
DATABASE_URL="postgresql://USUARIO:CONTRASEÑA@localhost:5432/avarunners"
PORT=3056
JWT_SECRET=tu-clave-secreta
```

Reemplaza:

- `USUARIO`: usuario de PostgreSQL (por ejemplo `postgres`)
- `CONTRASEÑA`: contraseña de ese usuario
- `localhost:5432` si tu PostgreSQL está en otro host o puerto

Ejemplo:

```env
DATABASE_URL="postgresql://postgres:miPassword@localhost:5432/avarunners"
PORT=3056
JWT_SECRET=clave-super-secreta-cambiar-en-produccion
```

---

## 3. Instalar dependencias (incluye Prisma)

Si aún no lo hiciste:

```bash
npm install
```

Con esto se instalan `prisma`, `@prisma/client` y el resto de dependencias.

---

## 4. Generar el cliente Prisma

Genera el cliente a partir del esquema en `prisma/schema.prisma`:

```bash
npm run db:generate
```

Equivale a `npx prisma generate`. Debe completar sin errores.

---

## 5. Crear las tablas en la base de datos

Prisma puede crear/actualizar las tablas sin escribir SQL a mano.

### Opción recomendada: `db push`

Sincroniza el esquema de Prisma con la base (crea/actualiza tablas; no genera archivos de migración):

```bash
npm run db:push
```

Equivale a `npx prisma db push`. Verás algo como “The following migration(s) have been applied…”.

### Opción con migraciones (para producción)

Si prefieres historial de migraciones:

```bash
npm run db:migrate
```

Te pedirá un nombre para la migración (por ejemplo `init`). Se creará una carpeta `prisma/migrations` y se aplicará la migración a la base.

---

## 6. Cargar datos de prueba (seed)

Ejecuta el seed para insertar equipos, territorios y usuarios de prueba:

```bash
npm run db:seed
```

Equivale a `npx prisma db seed`. El script:

- Inserta los **3 equipos** (Rojo, Blanco, Azul).
- Inserta los **15 territorios** de Paraguay (Asunción, Luque, Encarnación, etc.).
- Inserta **2 usuarios de prueba**:
  - **tijey@avarunners.com** (equipo Rojo), contraseña: `Prueba123`
  - **juan@avarunners.com** (equipo Blanco), contraseña: `Prueba123`

Puedes ejecutar el seed varias veces; usa `upsert` para no duplicar datos.

---

## 7. Arrancar la API

Con `DATABASE_URL` definida en `.env`, la API usará **Prisma** (PostgreSQL) en lugar de los repositorios en memoria:

```bash
npm run dev
```

La API quedará en `http://localhost:3056` (o el `PORT` de tu `.env`).

- **Sin** `DATABASE_URL`: se usan los mocks en memoria (los datos se pierden al reiniciar).
- **Con** `DATABASE_URL`: se usan los datos reales de PostgreSQL.

---

## Resumen de comandos

| Paso | Comando | Descripción |
|------|---------|-------------|
| 1 | Crear BD en PostgreSQL | Base `avarunners` |
| 2 | Editar `.env` | Definir `DATABASE_URL` |
| 3 | `npm install` | Instalar dependencias (incl. Prisma) |
| 4 | `npm run db:generate` | Generar cliente Prisma |
| 5 | `npm run db:push` (o `db:migrate`) | Crear/actualizar tablas |
| 6 | `npm run db:seed` | Insertar equipos, territorios y usuarios de prueba |
| 7 | `npm run dev` | Levantar la API con datos reales |

---

## Comandos útiles adicionales

- **Abrir Prisma Studio** (visor de datos en el navegador):
  ```bash
  npm run db:studio
  ```
- **Resetear la base** (borrar datos y volver a aplicar el esquema):
  ```bash
  npx prisma db push --force-reset
  npm run db:seed
  ```
  Usa con cuidado: borra todos los datos.

---

## Estructura de tablas (Prisma)

El esquema está en `prisma/schema.prisma`. Las tablas principales son:

- **equipos** – Rojo, Blanco, Azul
- **usuarios** – cuentas (email, contraseña, equipo)
- **territorios** – zonas de Paraguay (geometría en JSON)
- **actividades** – carreras/entrenamientos
- **desafios_vs** – desafíos entre usuarios
- **historial_territorios** – historial de conquistas

Los nombres de columnas en la BD están en **español** (por ejemplo `nombre_usuario`, `contrasena_hash`, `km_totales`) mediante `@map` en el esquema.

---

## Solución de problemas

- **“Can’t reach database server”**  
  Comprueba que PostgreSQL esté en marcha y que `DATABASE_URL` (host, puerto, usuario, contraseña) sea correcta.

- **“Schema not found” o errores de migración**  
  Asegúrate de haber ejecutado `npm run db:push` (o `db:migrate`) después de crear la base.

- **Prisma Client no generado**  
  Ejecuta `npm run db:generate` antes de `npm run dev`.

- **Seed falla por duplicados**  
  El seed usa `upsert`; si algo falla, revisa que las tablas `equipos` y `territorios` existan (paso 5).

Si quieres volver a empezar con la BD en blanco: crea de nuevo la base `avarunners`, ejecuta `db:push` y luego `db:seed`.
