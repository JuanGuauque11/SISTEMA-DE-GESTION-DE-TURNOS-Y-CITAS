const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getAll, getById, create, update, remove } = require('../controllers/service.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Servicios
 *   description: Catálogo de servicios de la barbería
 */

/**
 * @swagger
 * /api/services:
 *   get:
 *     summary: Listar todos los servicios activos
 *     tags: [Servicios]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *           enum: [corte, barba, combo, tratamiento, otro]
 *     responses:
 *       200:
 *         description: Lista de servicios
 */
router.get('/', getAll);

/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     summary: Obtener servicio por ID
 *     tags: [Servicios]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Datos del servicio
 */
router.get('/:id', getById);

/**
 * @swagger
 * /api/services:
 *   post:
 *     summary: Crear nuevo servicio (solo Admin)
 *     tags: [Servicios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, duracionMin, precio]
 *             properties:
 *               nombre: { type: string, example: "Corte Clásico" }
 *               descripcion: { type: string }
 *               duracionMin: { type: integer, example: 30 }
 *               precio: { type: number, example: 25000 }
 *               categoria:
 *                 type: string
 *                 enum: [corte, barba, combo, tratamiento, otro]
 *     responses:
 *       201:
 *         description: Servicio creado
 */
router.post('/', authenticate, authorize('admin'), [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('duracionMin').isInt({ min: 5 }).withMessage('Duración mínima 5 minutos'),
  body('precio').isFloat({ min: 0 }).withMessage('Precio inválido'),
], create);

/**
 * @swagger
 * /api/services/{id}:
 *   put:
 *     summary: Actualizar servicio (solo Admin)
 *     tags: [Servicios]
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
 *               nombre: { type: string }
 *               precio: { type: number }
 *               duracionMin: { type: integer }
 *               activo: { type: boolean }
 *     responses:
 *       200:
 *         description: Servicio actualizado
 */
router.put('/:id', authenticate, authorize('admin'), update);

/**
 * @swagger
 * /api/services/{id}:
 *   delete:
 *     summary: Eliminar servicio (solo Admin)
 *     tags: [Servicios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Servicio eliminado (soft delete)
 */
router.delete('/:id', authenticate, authorize('admin'), remove);

module.exports = router;
