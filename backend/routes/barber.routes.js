const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { getAll, getById, update, toggleStatus } = require('../controllers/barber.controller');

/**
 * @swagger
 * tags:
 *   name: Barberos
 *   description: Gestión de barberos y sus perfiles
 */

/**
 * @swagger
 * /api/barbers:
 *   get:
 *     summary: Listar todos los barberos activos
 *     tags: [Barberos]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de barberos con su información
 */
router.get('/', getAll);

/**
 * @swagger
 * /api/barbers/{id}:
 *   get:
 *     summary: Obtener barbero por ID
 *     tags: [Barberos]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Datos del barbero
 *       404:
 *         description: Barbero no encontrado
 */
router.get('/:id', getById);

/**
 * @swagger
 * /api/barbers/{id}:
 *   put:
 *     summary: Actualizar perfil de barbero
 *     tags: [Barberos]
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
 *               especialidad: { type: string }
 *               descripcion: { type: string }
 *               horarioInicio: { type: string, example: "08:00" }
 *               horarioFin: { type: string, example: "18:00" }
 *               diasLaborales:
 *                 type: string
 *                 example: "1,2,3,4,5,6"
 *                 description: "Días separados por coma (0=Dom, 1=Lun...)"
 *     responses:
 *       200:
 *         description: Perfil actualizado
 */
router.put('/:id', authenticate, authorize('admin', 'barbero'), update);

/**
 * @swagger
 * /api/barbers/{id}/toggle-status:
 *   put:
 *     summary: Activar o desactivar un barbero
 *     tags: [Barberos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: ID del barbero
 *     responses:
 *       200:
 *         description: Estado del barbero actualizado correctamente
 *       403:
 *         description: Solo el admin puede realizar esta acción
 *       404:
 *         description: Barbero no encontrado
 */
router.put('/:id/toggle-status', authenticate, authorize('admin'), toggleStatus);
module.exports = router;
