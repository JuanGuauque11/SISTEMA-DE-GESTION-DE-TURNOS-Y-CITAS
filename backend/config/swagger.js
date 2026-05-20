const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '💈 BarberKing API',
      version: '1.0.0',
      description: `
## API REST para Gestión de Turnos y Citas - BarberKing

Sistema completo para administrar citas, barberos, servicios y usuarios de una barbería.

### Autenticación
La mayoría de endpoints requieren un token **JWT Bearer**.
1. Regístrate o inicia sesión en \`/api/auth/register\` o \`/api/auth/login\`
2. Copia el token recibido
3. Haz clic en **Authorize** e ingresa: \`Bearer <tu_token>\`

### Roles
- **admin**: Acceso total al sistema
- **barbero**: Gestión de sus propias citas
- **cliente**: Agendamiento y consulta de sus citas
      `,
      contact: {
        name: 'Juan Andres Forero Guauque',
        email: 'soporte@barberking.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de Desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingresa el token JWT obtenido al iniciar sesión',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error en la solicitud' },
            errors: { type: 'array', items: { type: 'object' } },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
