require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const fs = require('fs');

const { connectDB, sequelize } = require('./config/database');
const swaggerSpec = require('./config/swagger');
const { errorHandler, notFound } = require('./middleware/error.middleware');

// ── Rutas ──────────────────────────────────────────────────────
const authRoutes        = require('./routes/auth.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const barberRoutes      = require('./routes/barber.routes');
const serviceRoutes     = require('./routes/service.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Crear directorio de BD si no existe ───────────────────────
const dbDir = path.resolve('./database');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

// ── Middlewares globales ───────────────────────────────────────
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
    'http://localhost:5500',
    'http://localhost:3001',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Swagger UI ─────────────────────────────────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: `
    .swagger-ui .topbar { background-color: #1a1a1a; }
    .swagger-ui .topbar-wrapper img { display: none; }
    .swagger-ui .topbar-wrapper::after { content: '💈 BarberKing API'; color: #c9a84c; font-size: 1.4rem; font-weight: bold; }
  `,
  customSiteTitle: 'BarberKing API Docs',
  swaggerOptions: { persistAuthorization: true },
}));

// Endpoint para descargar el JSON de Swagger
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));

// ── Rutas API ──────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/barbers',      barberRoutes);
app.use('/api/services',     serviceRoutes);

// ── Health check ───────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '💈 BarberKing API funcionando correctamente',
    version: '1.0.0',
    docs: `http://localhost:${PORT}/api/docs`,
    timestamp: new Date().toISOString(),
  });
});

// ── 404 y Error handler ────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Iniciar servidor ───────────────────────────────────────────
const start = async () => {
  await connectDB();
  // En desarrollo sincroniza sin borrar datos; en producción usa migraciones
  await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });

  app.listen(PORT, () => {
    console.log('\n💈 ========================================');
    console.log(`   BarberKing API corriendo en puerto ${PORT}`);
    console.log('==========================================');
    console.log(`🌐 API:    http://localhost:${PORT}/api/health`);
    console.log(`📖 Docs:   http://localhost:${PORT}/api/docs`);
    console.log(`🗄️  BD:     SQLite → ./database/barberia.db`);
    console.log('==========================================\n');
  });
};

start();
