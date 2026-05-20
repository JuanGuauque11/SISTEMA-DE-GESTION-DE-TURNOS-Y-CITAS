# 💈 BarberKing — Sistema de Gestión de Turnos y Citas

> Aplicación web full-stack para la gestión de citas de una barbería.
> **Stack:** Node.js + Express + SQLite (Backend) · HTML + CSS + JS Vanilla (Frontend)

---

## 📁 Estructura del Proyecto

```
barberia/
├── backend/
│   ├── config/
│   │   ├── database.js       ← Conexión SQLite con Sequelize
│   │   └── swagger.js        ← Configuración de Swagger / OpenAPI 3.0
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── appointment.controller.js
│   │   ├── barber.controller.js
│   │   └── service.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js    ← JWT + control de roles
│   │   └── error.middleware.js   ← Manejo global de errores
│   ├── models/
│   │   ├── index.js          ← Asociaciones entre modelos
│   │   ├── User.js
│   │   ├── Barber.js
│   │   ├── Service.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── appointment.routes.js
│   │   ├── barber.routes.js
│   │   └── service.routes.js
│   ├── utils/
│   │   └── seeder.js         ← Datos de prueba
│   ├── database/             ← Generado automáticamente (SQLite)
│   ├── .env.example
│   ├── package.json
│   └── server.js             ← Punto de entrada
│
└── frontend/
    ├── css/
    │   ├── variables.css     ← Tokens de diseño (colores, fuentes, etc.)
    │   ├── components.css    ← Botones, forms, badges, modals, toasts
    │   ├── auth.css          ← Estilos página de login/registro
    │   └── dashboard.css     ← Layout sidebar + main, cards, slots
    ├── js/
    │   ├── api.js            ← Cliente HTTP centralizado (BK.Auth, BK.Appointments...)
    │   ├── utils.js          ← Guards, toasts, formateo, helpers
    │   ├── auth.js           ← Lógica login / registro
    │   ├── dashboard-cliente.js
    │   └── dashboard-admin.js
    ├── pages/
    │   ├── dashboard-cliente.html
    │   ├── dashboard-barbero.html
    │   └── dashboard-admin.html
    └── index.html            ← Login / Registro
```

---

## 🚀 Instalación y Puesta en Marcha

### 1. Clonar / abrir el proyecto

```bash
cd barberia/backend
```

### 2. Instalar dependencias del backend

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
# Edita .env si necesitas cambiar el puerto o la clave JWT
```

### 4. Cargar datos de prueba (seeder)

```bash
npm run seed
```

Esto crea la base de datos SQLite con usuarios, barberos, servicios y citas de ejemplo.

### 5. Iniciar el servidor

```bash
npm run dev     # Desarrollo con nodemon (auto-reload)
# o
npm start       # Producción
```

El servidor arranca en **http://localhost:3000**

### 6. Abrir el Frontend

Usa **Live Server** (VS Code) o cualquier servidor estático apuntando a la carpeta `frontend/`.

Con Live Server: clic derecho sobre `frontend/index.html` → *Open with Live Server*

---

## 🌐 URLs Importantes

| Recurso | URL |
|---------|-----|
| API Health | http://localhost:3000/api/health |
| **Swagger UI** | **http://localhost:3000/api/docs** |
| Swagger JSON | http://localhost:3000/api/docs.json |
| Frontend Login | http://127.0.0.1:5500/index.html |

---

## 🔑 Credenciales de Prueba

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Admin | admin@barberking.com | admin123 |
| Barbero | carlos@barberking.com | barbero123 |
| Barbero | luis@barberking.com | barbero123 |
| Cliente | andres@email.com | cliente123 |
| Cliente | mario@email.com | cliente123 |

---

## 📖 Endpoints de la API

### Autenticación
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | /api/auth/register | Registrar usuario | ❌ |
| POST | /api/auth/login | Iniciar sesión | ❌ |
| GET | /api/auth/me | Usuario actual | ✅ |
| PUT | /api/auth/profile | Actualizar perfil | ✅ |

### Citas
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| GET | /api/appointments | Listar citas (por rol) | ✅ |
| GET | /api/appointments/:id | Detalle de cita | ✅ |
| POST | /api/appointments | Crear cita | ✅ |
| PUT | /api/appointments/:id | Actualizar estado | ✅ |
| DELETE | /api/appointments/:id | Cancelar cita | ✅ |
| GET | /api/appointments/availability | Ver horarios disponibles | ✅ |

### Barberos
| Método | Ruta | Auth |
|--------|------|------|
| GET | /api/barbers | ❌ |
| GET | /api/barbers/:id | ❌ |
| PUT | /api/barbers/:id | ✅ Admin/Barbero |

### Servicios
| Método | Ruta | Auth |
|--------|------|------|
| GET | /api/services | ❌ |
| GET | /api/services/:id | ❌ |
| POST | /api/services | ✅ Admin |
| PUT | /api/services/:id | ✅ Admin |
| DELETE | /api/services/:id | ✅ Admin |

---

## 🛠️ Tecnologías

### Backend
- **Node.js + Express** — servidor y API REST
- **Sequelize + SQLite** — ORM y base de datos
- **JWT + bcryptjs** — autenticación y seguridad
- **Swagger (OpenAPI 3.0)** — documentación interactiva
- **express-validator** — validación de datos

### Frontend
- **HTML5 + CSS3 + JavaScript ES6+** — sin frameworks
- **Arquitectura modular** — css y js separados por responsabilidad
- **Fetch API** — comunicación con el backend
- **Google Fonts** — Playfair Display + DM Sans

---

## 👨‍💻 Autor

Juan Andres Forero Guauque  
Proyecto académico — Gestión de Turnos y Citas para Barbería
