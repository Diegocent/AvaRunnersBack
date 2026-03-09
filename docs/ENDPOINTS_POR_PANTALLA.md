# AvaRunners – Endpoints por pantalla

Este documento describe los endpoints disponibles en la API del backend para cada pantalla de la aplicación AvaRunners, con foco en **registro e inicio de sesión**.

**Base URL (desarrollo):** `http://localhost:3056`

---

## ¿Necesito crear la base de datos?

**No.** El backend usa actualmente **repositorios en memoria (Mock)**. Al ejecutar `npm run dev` la API funciona sin configurar ninguna base de datos. Los datos (usuarios, actividades, etc.) se pierden al reiniciar el servidor.

Cuando quieras **persistencia real**, en la carpeta `database/` hay scripts SQL (por ejemplo `init-simple.sql`) y un `README.md` con instrucciones para crear la base en PostgreSQL. En ese momento tendrás que crear la BD manualmente y, en el código, reemplazar los repositorios Mock por implementaciones que usen la base de datos.

**Si usas Prisma con PostgreSQL:** Para que el registro de usuarios funcione (por `equipoId`), los equipos deben existir en la BD. Ejecuta las migraciones y el seed:
- `npm run db:push` — sincroniza el esquema con la BD
- `npm run db:seed` — crea los 3 equipos (y datos iniciales)
- O en un solo paso: `npm run db:setup`

Los IDs de equipos que devuelve `GET /equipos` o `GET /equipos/para-registro` son los que debes usar en `equipoId` al registrar un usuario.

---

## 1. Pantalla Splash / Bienvenida

Pantalla inicial con logo y mensaje "Bienvenido a tu viaje de entrenamiento".


| Acción                                  | Endpoint              | Método | Descripción                                                                                                                                                                                              |
| --------------------------------------- | --------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verificar si el usuario ya tiene sesión | `GET /auth/mi-perfil` | GET    | Si la app guarda el token, puede llamar a este endpoint con `Authorization: Bearer <token>` para validar el token y decidir si redirigir a Home o a Login. Si responde 200, el usuario está autenticado. |


**Headers:** `Authorization: Bearer <token>`

---

## 2. Pantalla Login (Inicio de sesión)

Campos: Email/Phone, Password. Botón "SIGN IN". Opciones "Sign up" y login con Google/Facebook.

### 2.1 Iniciar sesión con email y contraseña


| Endpoint               | Método | Descripción                                                                                                |
| ---------------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| `/auth/iniciar-sesion` | POST   | Autentica al usuario con email y contraseña. Devuelve `tokenAcceso`, `refreshToken` y datos del `usuario`. |


**Body (JSON):**

```json
{
  "email": "usuario@ejemplo.com",
  "contrasena": "tuContrasenaSegura"
}
```

**Respuesta 200 (éxito):**

```json
{
  "estado": "exito",
  "datos": {
    "tokenAcceso": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "usuario": {
      "id": "abc123",
      "nombreUsuario": "Tijey",
      "email": "usuario@ejemplo.com",
      "urlAvatar": "https://res.cloudinary.com/...",
      "equipo": "ROJO",
      "kmTotales": 0,
      "fechaCreacion": "2025-02-26T..."
    }
  }
}
```

**Errores:** 401 si email o contraseña son incorrectos.

### 2.2 Refrescar token


| Endpoint                | Método | Descripción                                                                                                                       |
| ----------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `/auth/refrescar-token` | POST   | Obtiene un nuevo `tokenAcceso` y `refreshToken` usando un refresh token válido. El refresh token anterior se invalida (rotación). |


**Body (JSON):**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Respuesta 200 (éxito):** Igual que login, con nuevo `tokenAcceso` y `refreshToken`.

### 2.3 Registrar nueva cuenta (enlace "Sign up")

Lleva al flujo de **Crea tu cuenta** y **Elige tu equipo**. Ver secciones 3 y 6.

### 2.4 Login con Google / Facebook

No implementado en el backend actual. Quedaría para una futura versión (OAuth).

---

## 3. Pantalla "Crea tu cuenta" (Registro)

El registro puede hacerse de **dos formas**:

### Registro en 3 pasos (recomendado)

1. **Paso 1 – Email, usuario y contraseña:** `POST /auth/registrar-paso1`
2. **Paso 2 – Selección de avatar (URL Cloudinary):** `PUT /auth/registrar-paso2` (requiere token)
3. **Paso 3 – Selección de equipo por ID:** `PUT /auth/registrar-paso3` (requiere token)

Los equipos se obtienen con `GET /equipos/para-registro`, que devuelve id, nombre, descripción y porcentaje de usuarios por equipo. Se guarda por **ID del equipo**, no por nombre.

### Registro legacy (un solo paso)

La app puede usar `POST /auth/registrar` enviando nombre, email, contraseña y **equipoId** (ID del equipo en la base de datos). Los equipos deben existir antes de crear usuarios (ejecutar seed o script de inicialización de la BD).

### 3.1 Registro paso 1 (email, usuario, contraseña)


| Endpoint                | Método | Descripción                                                                                                               |
| ----------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------- |
| `/auth/registrar-paso1` | POST   | Crea usuario solo con email, nombre de usuario y contraseña. Devuelve `tokenAcceso` y `refreshToken`. No requiere equipo. |


**Body (JSON):**

```json
{
  "nombreUsuario": "Tobias Jara",
  "email": "email@gmail.com",
  "contrasena": "XXXXXXXXXX",
  "confirmarContrasena": "XXXXXXXXXX"
}
```

**Respuesta 201 (éxito):** `tokenAcceso`, `refreshToken` y `usuario` (sin equipo aún).

### 3.2 Registrar usuario (legacy – un solo paso)

El equipo se envía **solo por ID del registro en la base de datos** (el mismo `id` que devuelve `GET /equipos` o `GET /equipos/para-registro`). No se usan diccionarios ni números mágicos: debe usarse el ID tal como está guardado en la BD.

**Requisito previo:** Tienen que existir equipos en la base de datos. Si usas Prisma: `npm run db:push` y luego `npm run db:seed` (o `npm run db:setup`). Si usas SQL: ejecutar `database/init-simple.sql`.

| Endpoint          | Método | Descripción                                                                                    |
| ----------------- | ------ | ---------------------------------------------------------------------------------------------- |
| `/auth/registrar` | POST   | Crea un nuevo usuario con equipo en un solo paso. Requiere nombre, email, contraseña y **equipoId** (ID del equipo en la BD). |


**Body (JSON):**

```json
{
  "nombreUsuario": "Tobias Jara",
  "email": "email@gmail.com",
  "contrasena": "XXXXXXXXXX",
  "confirmarContrasena": "XXXXXXXXXX",
  "equipoId": "11111111-1111-1111-1111-111111111111"
}
```

El valor de `equipoId` debe ser uno de los `id` devueltos por `GET /equipos` o `GET /equipos/para-registro` (el ID con el que se insertó el equipo en la base de datos).


| Campo                 | Tipo   | Obligatorio | Descripción                                                                                                       |
| --------------------- | ------ | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `nombreUsuario`       | string | Sí          | Nombre completo o nombre de usuario (pantalla "Nombre Completo").                                                 |
| `email`               | string | Sí          | Correo electrónico.                                                                                               |
| `contrasena`          | string | Sí          | Contraseña.                                                                                                       |
| `confirmarContrasena` | string | No          | Si se envía, debe ser igual a `contrasena`. Si no coinciden, la API responde 400.                                 |
| `equipoId`            | string | Sí          | ID del equipo en la base de datos (el mismo que devuelve `GET /equipos` o `GET /equipos/para-registro`).            |


**Respuesta 201 (éxito):**

```json
{
  "estado": "exito",
  "datos": {
    "tokenAcceso": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "usuario": {
      "id": "xyz789",
      "nombreUsuario": "Tobias Jara",
      "email": "email@gmail.com",
      "urlAvatar": null,
      "equipo": "ROJO",
      "kmTotales": 0,
      "fechaCreacion": "2025-02-26T..."
    }
  }
}
```

**Errores:**

- 400 – "El email ya está registrado"
- 400 – "El nombre de usuario está en uso"
- 400 – "Las contraseñas no coinciden" (si se envía `confirmarContrasena` y no coincide)
- 400 – "equipoId es requerido" o "Equipo no encontrado" (si no se envía `equipoId` o no existe en la BD; asegúrate de tener equipos creados, p. ej. ejecutando el seed)

---

## 4. Pantalla "Selecciona tu corredor" (Paso 2 del registro)

El usuario elige un avatar y pulsa "CONFIRMAR PERFIL". El avatar se guarda como URL de Cloudinary.


| Endpoint                | Método | Descripción                                                                            |
| ----------------------- | ------ | -------------------------------------------------------------------------------------- |
| `/auth/registrar-paso2` | PUT    | Actualiza el avatar del usuario autenticado. Requiere `urlAvatar` (URL de Cloudinary). |


**Headers:** `Authorization: Bearer <token>` (token obtenido en paso 1)

**Body (JSON):**

```json
{
  "urlAvatar": "https://res.cloudinary.com/tu-cloud/image/upload/v1/avatars/mi_avatar.png"
}
```

---

## 5. Pantalla "Invita a tus amigos" (Paso 2/2)

Opcional: "ENVIAR AMIGOS" o "SALTAR POR AHORA".

No hay endpoints implementados para invitaciones ni recompensas por invitar amigos. Queda como funcionalidad futura.

---

## 6. Pantalla "Elige tu equipo"

Los equipos son **solo ROJO, BLANCO y AZUL** (IDs fijos). El usuario elige uno y pulsa "CONFIRMAR SELECCION". Se guarda **únicamente el ID del equipo** (`equipoId`) en el usuario. En respuestas se muestran nombre y descripción del equipo.

### 6.1 Listar equipos para registro (con porcentaje de usuarios)


| Endpoint                 | Método | Descripción                                                                                                                                                            |
| ------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/equipos/para-registro` | GET    | Devuelve equipos con id, nombre, descripcion y porcentajeUsuarios (porcentaje de usuarios que pertenecen al equipo). Para la pantalla de selección en registro paso 3. |


**Respuesta 200:**

```json
{
  "estado": "exito",
  "datos": [
    {
      "id": "11111111-1111-1111-1111-111111111111",
      "nombre": "Equipo Rojo",
      "descripcion": "Equipo de corredores apasionados por el color rojo.",
      "porcentajeUsuarios": 45.5
    },
    ...
  ]
}
```

### 6.2 Listar todos los equipos


| Endpoint   | Método | Descripción                                                                                                  |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------ |
| `/equipos` | GET    | Devuelve todos los equipos con id, nombre, tipo, color, kmTotales, territoriosControlados, cantidadMiembros. |


### 6.3 Asignar usuario al equipo (registro paso 3)


| Endpoint                | Método | Descripción                                                             |
| ----------------------- | ------ | ----------------------------------------------------------------------- |
| `/auth/registrar-paso3` | PUT    | Asigna el equipo al usuario autenticado por `equipoId`. Requiere token. |


**Headers:** `Authorization: Bearer <token>`

**Body (JSON):**

```json
{
  "equipoId": "11111111-1111-1111-1111-111111111111"
}
```

El equipo debe existir (se valida por ID). Se incrementa la cantidad de miembros del equipo.

---

## 7. Pantalla Home (Inicio)

Saludo, Total Calorías, Total Distancia, gráfico semanal y lista de actividades.


| Endpoint          | Método | Descripción                                                                                                                                  |
| ----------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `/auth/mi-perfil` | GET    | Obtiene datos y estadísticas del usuario (nombre, email, equipo, kmTotales, territoriosControlados, ranking). Útil para el saludo y resumen. |


**Headers:** `Authorization: Bearer <token>`

| `/actividades/mis-actividades` | GET | Lista de actividades del usuario (para "Actividades" y resumen). Requiere `Authorization: Bearer <token>`. |
| `/actividades` | POST | Registrar una nueva actividad (distancia en km, opcional territorio a conquistar). Requiere token. |
| `/rankings/semanal` | GET | Ranking semanal (para "Esta semana" y filtro Semanal en Ranking). |

---

## 8. Pantalla Ranking

Filtros Diario/Semanal/Mensual y lista de clasificación.


| Endpoint             | Método | Descripción                                                                          |
| -------------------- | ------ | ------------------------------------------------------------------------------------ |
| `/rankings/usuarios` | GET    | Ranking de usuarios por km totales. Query opcional: `limite` (número de resultados). |
| `/rankings/equipos`  | GET    | Ranking de equipos por territorios controlados.                                      |
| `/rankings/semanal`  | GET    | Ranking de actividad semanal. Query opcional: `limite`.                              |
| `/rankings/mensual`  | GET    | Ranking de actividad mensual. Query opcional: `limite`.                              |


---

## 9. Pantalla Ajustes / Perfil

Información del usuario, "Información Personal", "Redes Sociales", "Notificaciones".


| Endpoint          | Método | Descripción                                                               |
| ----------------- | ------ | ------------------------------------------------------------------------- |
| `/auth/mi-perfil` | GET    | Obtiene datos actuales del usuario (nombre, email, equipo, estadísticas). |


**Headers:** `Authorization: Bearer <token>`

Actualización de nombre, email, redes sociales y preferencias de notificaciones **no está implementada** en la API actual. Sería necesario añadir, por ejemplo, `PUT /auth/mi-perfil` o rutas específicas para cada tipo de ajuste.

---

## 10. Cerrar sesión


| Endpoint              | Método | Descripción                                                                                                                  |
| --------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `/auth/cerrar-sesion` | POST   | Cierra sesión. Invalida el access token del header. Opcionalmente, envía `refreshToken` en el body para invalidarlo también. |


**Headers:** `Authorization: Bearer <token>`

**Body (opcional):**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

El cliente debe eliminar ambos tokens (access y refresh) tras cerrar sesión.

---

## Resumen rápido – Registro y login


| Pantalla / Acción                            | Endpoint                 | Método |
| -------------------------------------------- | ------------------------ | ------ |
| Login (SIGN IN)                              | `/auth/iniciar-sesion`   | POST   |
| Refrescar token                              | `/auth/refrescar-token`  | POST   |
| Registro paso 1 (email, usuario, contraseña) | `/auth/registrar-paso1`  | POST   |
| Registro paso 2 (avatar URL Cloudinary)      | `/auth/registrar-paso2`  | PUT    |
| Registro paso 3 (equipo por ID)              | `/auth/registrar-paso3`  | PUT    |
| Registro legacy (un solo paso)               | `/auth/registrar`        | POST   |
| Equipos para registro (con porcentaje)       | `/equipos/para-registro` | GET    |
| Listar equipos                               | `/equipos`               | GET    |
| Mi perfil / verificar token                  | `/auth/mi-perfil`        | GET    |
| Cerrar sesión                                | `/auth/cerrar-sesion`    | POST   |


Todos los endpoints de autenticación están bajo el prefijo `/auth`. La documentación interactiva (Swagger) está disponible en:

`**http://localhost:3056/api-docs**`