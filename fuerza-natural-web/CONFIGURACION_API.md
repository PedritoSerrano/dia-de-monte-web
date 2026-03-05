# Configuración del Backend API

## 📋 Requisitos

El proyecto está configurado para conectarse a un backend API REST en:
```
http://localhost:8000/api
```

## 🔧 Endpoints Requeridos

### Autenticación

#### POST `/api/login`
Credenciales de usuario
```json
Request:
{
  "email": "usuario@example.com",
  "password": "password123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "nombre": "Usuario Demo",
    "email": "usuario@example.com",
    "tipo_usuario": "admin"
  }
}

Error (401):
{
  "message": "Credenciales incorrectas"
}
```

#### POST `/api/register`
Registro de nuevo usuario
```json
Request:
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "password123",
  "tipo_usuario": "candidate"
}

Response (201):
{
  "message": "Usuario registrado exitosamente",
  "user": { ... }
}
```

#### POST `/api/logout`
Cerrar sesión
```json
Request: {}
Response (200): { "message": "Sesión cerrada" }
```

---

### Fincas

#### GET `/api/fincas`
Obtener todas las fincas
```json
Response (200):
[
  {
    "id": 1,
    "id_propietario": 1,
    "nombre": "Finca El Robledal",
    "ubicacion": "Cáceres, Extremadura",
    "extension": 450,
    "descripcion": "Finca dedicada a la caza mayor...",
    "estado": "activo",
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
]
```

#### GET `/api/fincas/:id`
Obtener una finca por ID

#### POST `/api/fincas`
Crear nueva finca

#### PUT `/api/fincas/:id`
Actualizar finca

#### DELETE `/api/fincas/:id`
Eliminar finca

---

### Usuarios

#### GET `/api/usuarios`
Obtener todos los usuarios
```json
Response (200):
[
  {
    "id": 1,
    "nombre": "Admin User",
    "email": "admin@example.com",
    "tipo_usuario": "admin",
    "estado": "activo",
    "telefono": "+34 600 000 000",
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

#### GET `/api/usuarios/:id`
Obtener usuario por ID

#### POST `/api/usuarios`
Crear nuevo usuario

#### PUT `/api/usuarios/:id`
Actualizar usuario

#### DELETE `/api/usuarios/:id`
Eliminar usuario

#### POST `/api/usuarios/:id/revocar-sesiones`
**⚠️ Requerido para expulsar al usuario de la app Flutter.**
Revoca todos los tokens activos del usuario (Laravel Sanctum: `$user->tokens()->delete()`).
```json
Response (200): { "message": "Sesiones revocadas" }
```
> Si este endpoint no existe, asegúrate de que el método `destroy` del `UsuarioController`
> ejecute `$user->tokens()->delete()` **antes** de `$user->delete()`, o que la tabla
> `personal_access_tokens` tenga `ON DELETE CASCADE` sobre `tokenable_id`.

---

### Reservas

#### GET `/api/reservas`
Obtener todas las reservas
```json
Response (200):
[
  {
    "id": 1,
    "id_evento": 5,
    "id_usuario": 2,
    "fecha_reserva": "2024-02-15T10:00:00Z",
    "estado": "confirmada",
    "metodo_pago": "tarjeta",
    "created_at": "2024-02-01T09:00:00Z"
  }
]
```

#### GET `/api/reservas/:id`
Obtener reserva por ID

#### POST `/api/reservas`
Crear nueva reserva

#### PUT `/api/reservas/:id`
Actualizar reserva

#### DELETE `/api/reservas/:id`
Eliminar reserva

---

### Eventos

#### GET `/api/eventos`
Obtener todos los eventos
```json
Response (200):
[
  {
    "id": 1,
    "id_finca": 1,
    "nombre": "Montería de Invierno",
    "descripcion": "Evento de caza mayor...",
    "fecha_inicio": "2024-03-15T08:00:00Z",
    "fecha_fin": "2024-03-15T18:00:00Z",
    "precio": 450.00,
    "capacidad_maxima": 20,
    "estado": "activo"
  }
]
```

#### GET `/api/eventos/:id`
#### POST `/api/eventos`
#### PUT `/api/eventos/:id`
#### DELETE `/api/eventos/:id`

---

### Valoraciones

#### GET `/api/valoraciones`
Obtener todas las valoraciones
```json
Response (200):
[
  {
    "id": 1,
    "id_finca": 1,
    "id_usuario": 2,
    "puntuacion": 5,
    "comentario": "Excelente finca, muy bien organizado",
    "created_at": "2024-02-20T15:30:00Z"
  }
]
```

#### GET `/api/valoraciones/:id`
#### POST `/api/valoraciones`
#### PUT `/api/valoraciones/:id`
#### DELETE `/api/valoraciones/:id`

---

### Comprobantes

#### GET `/api/comprobantes`
#### GET `/api/comprobantes/:id`
#### POST `/api/comprobantes`

---

## 🔐 Autenticación

Todas las peticiones (excepto login y register) deben incluir el header:
```
Authorization: Bearer {token}
```

El interceptor en `src/app/interceptors/auth.interceptors.ts` agrega este header automáticamente.

---

## 🚀 Iniciar el Backend

### Si usas Laravel:
```bash
cd backend
php artisan serve
```

### Si usas Node.js/Express:
```bash
cd backend
npm start
```

### Si usas Python/Django:
```bash
cd backend
python manage.py runserver 8000
```

---

## ✅ Verificar Conexión

1. Abre la consola del navegador (F12)
2. Ve a la pestaña "Network"
3. Inicia sesión en el frontend
4. Deberías ver las peticiones a `http://localhost:8000/api/login`

---

## 🐛 Solución de Problemas

### Error: "No se pudo conectar al servidor"
- ✅ Verifica que el backend esté ejecutándose
- ✅ Verifica la URL en `src/environments/environment.ts`
- ✅ Verifica CORS en el backend

### Error: "404 Not Found"
- ✅ Verifica que las rutas del API existan
- ✅ Verifica el prefijo `/api` en las URLs

### Error: "401 Unauthorized"
- ✅ Verifica las credenciales
- ✅ Verifica que el token se esté guardando en localStorage
- ✅ Verifica el interceptor de autenticación

---

## 📊 Datos de Prueba

Para desarrollo, puedes crear datos de prueba:

### Usuario Admin:
```
Email: admin@fuerzanatural.com
Password: Admin123!
```

### Usuarios de Prueba:
```
Email: user1@test.com
Password: Test123!
```

---

## 🔄 Flujo de Autenticación

1. Usuario ingresa email y password
2. Frontend envía POST a `/api/login`
3. Backend valida y devuelve token JWT
4. Frontend guarda token en localStorage
5. Todas las peticiones subsecuentes incluyen el token
6. Dashboard carga datos automáticamente

---

## 📝 Estructura de Respuestas

### Éxito:
```json
{
  "data": [...],
  "message": "Operación exitosa"
}
```

### Error:
```json
{
  "error": true,
  "message": "Descripción del error",
  "details": { ... }
}
```

---

## 🎯 Estado Actual

✅ Frontend configurado y listo
✅ Todos los servicios implementados
✅ Rutas protegidas con guard
✅ Interceptor de autenticación activo
✅ Validaciones de formularios
✅ Manejo de errores

⚠️ **Falta:** Backend API ejecutándose

---

## 📞 Contacto

Si necesitas ayuda con la configuración del backend, verifica la documentación del proyecto backend.
