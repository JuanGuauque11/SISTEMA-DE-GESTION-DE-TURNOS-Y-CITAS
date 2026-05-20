const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const {
  getAll, getById, create, update, cancel, getAvailability,
} = require('../controllers/appointment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Citas
 *   description: Gestión de citas y turnos
 */

/**
 * @swagger
 * /api/appointments/availability:
 *   get:
 *     summary: Consultar disponibilidad de un barbero en una fecha
 *     tags: [Citas]
 *     parameters:
 *       - in: query
 *         name: barberoId
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: fecha
 *         required: true
 *         schema: { type: string, format: date, example: "2025-08-15" }
 *       - in: query
 *         name: servicioId
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Lista de slots disponibles y ocupados
 */
router.get('/availability', authenticate, getAvailability);

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: Listar citas (filtros por rol)
 *     tags: [Citas]
 *     parameters:
 *       - in: query
 *         name: fecha
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: estado
 *         schema: { type: string, enum: [pendiente, confirmada, en_progreso, completada, cancelada] }
 *     responses:
 *       200:
 *         description: Lista de citas según el rol del usuario
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Obtener cita por ID
 *     tags: [Citas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Datos de la cita
 *       404:
 *         description: Cita no encontrada
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Crear nueva cita
 *     tags: [Citas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [barberoId, servicioId, fecha, horaInicio]
 *             properties:
 *               barberoId:
 *                 type: integer
 *                 example: 1
 *               servicioId:
 *                 type: integer
 *                 example: 1
 *               fecha:
 *                 type: string
 *                 format: date
 *                 example: "2025-08-20"
 *               horaInicio:
 *                 type: string
 *                 example: "10:00"
 *               notas:
 *                 type: string
 *                 example: "Quiero corte fade"
 *     responses:
 *       201:
 *         description: Cita creada exitosamente
 *       409:
 *         description: Horario no disponible
 */
router.post('/', authenticate, [
  body('barberoId').isInt({ min: 1 }).withMessage('barberoId inválido'),
  body('servicioId').isInt({ min: 1 }).withMessage('servicioId inválido'),
  body('fecha').isDate().withMessage('Fecha inválida (YYYY-MM-DD)'),
  body('horaInicio').matches(/^\d{2}:\d{2}$/).withMessage('Hora inválida (HH:mm)'),
], create);

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     summary: Actualizar estado o datos de una cita
 *     tags: [Citas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [pendiente, confirmada, en_progreso, completada, cancelada]
 *               notas:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cita actualizada
 */
router.put('/:id', authenticate, update);

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     summary: Cancelar una cita
 *     tags: [Citas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Cita cancelada
 *       403:
 *         description: Sin permisos
 */
router.delete('/:id', authenticate, cancel);

module.exports = router;
