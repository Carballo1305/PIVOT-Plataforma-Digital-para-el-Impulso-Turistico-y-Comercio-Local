# Pivot backend

## Inicio

1. Importa `databases/pivot_db (1).sql` en MariaDB/MySQL. Si ya tenías la base creada, ejecuta `migrations/20261103_expand_gallery_image_urls.sql`.
2. Desde esta carpeta, ejecuta `npm install` si aún no están instaladas las dependencias.
3. Configura las variables de conexión si no usas los valores locales predeterminados:
   - `DB_HOST` (predeterminado: `localhost`)
   - `DB_PORT` (predeterminado: `3306`)
   - `DB_NAME` (predeterminado: `pivot_db`)
   - `DB_USER` (predeterminado: `root`)
   - `DB_PASSWORD` (predeterminado: `1234`)
4. Ejecuta `npm start`. La API queda disponible en `http://localhost:3000`.

El esquema debe estar importado antes de iniciar el servidor; el backend no modifica automáticamente las tablas.

## Funciones conectadas

La API usa rutas REST bajo `/api`:

| Método | Ruta | Función |
|---|---|---|
| `POST` | `/api/auth/register` | Crear cuenta |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `PATCH` | `/api/users/:id` | Actualizar perfil |
| `POST` | `/api/users/:userId/provider` | Cambiar cuenta a proveedor |
| `GET` | `/api/businesses/hotels` | Listar hoteles aprobados |
| `GET` | `/api/businesses/restaurants` | Listar restaurantes aprobados |
| `GET` | `/api/businesses/tourist-spots` | Listar sitios aprobados |
| `GET` | `/api/businesses/:id` | Obtener negocio y sus detalles |
| `GET` | `/api/businesses/managed?userId=...` | Listar negocios del proveedor o administración |
| `POST` | `/api/businesses` | Crear negocio |
| `PUT` | `/api/businesses/:id` | Editar negocio |
| `DELETE` | `/api/businesses/:id` | Eliminar negocio |
| `GET` | `/api/users/:userId/favorites/ids` | Obtener IDs favoritos |
| `GET` | `/api/users/:userId/favorites` | Obtener favoritos completos |
| `PUT` / `DELETE` | `/api/users/:userId/favorites/:businessId` | Guardar o quitar favorito |
| `GET` | `/api/admin/businesses/pending?adminId=...` | Listar solicitudes pendientes |
| `PATCH` | `/api/admin/businesses/:id` | Aprobar o rechazar negocio |

Las contraseñas se almacenan con bcrypt y se verifican con `bcrypt.compare`. El esquema de prueba usa roles normalizados en `roles` y `usuario_roles`; el campo público `rol` incluido en las respuestas es el rol principal calculado por el backend.

El frontend usa el proxy de Vite hacia `http://localhost:3000`. Si el backend está en otra dirección, define `VITE_API_URL` en el entorno del frontend. `GET /api/health` confirma que el servicio está disponible.
