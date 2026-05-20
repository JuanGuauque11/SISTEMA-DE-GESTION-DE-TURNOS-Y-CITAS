const { validationResult } = require('express-validator');
const { Service } = require('../models');

/**
 * GET /api/services
 */
const getAll = async (req, res, next) => {
  try {
    const { categoria } = req.query;
    const where = { activo: true };
    if (categoria) where.categoria = categoria;

    const services = await Service.findAll({ where, order: [['categoria', 'ASC'], ['nombre', 'ASC']] });
    res.json({ success: true, data: { total: services.length, servicios: services } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/services/:id
 */
const getById = async (req, res, next) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Servicio no encontrado.' });
    res.json({ success: true, data: { servicio: service } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/services  (Admin)
 */
const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Datos inválidos', errors: errors.array() });
    }

    const { nombre, descripcion, duracionMin, precio, categoria } = req.body;
    const service = await Service.create({ nombre, descripcion, duracionMin, precio, categoria });
    res.status(201).json({ success: true, message: 'Servicio creado.', data: { servicio: service } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/services/:id  (Admin)
 */
const update = async (req, res, next) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Servicio no encontrado.' });

    const { nombre, descripcion, duracionMin, precio, categoria, activo } = req.body;
    await service.update({ nombre, descripcion, duracionMin, precio, categoria, activo });
    res.json({ success: true, message: 'Servicio actualizado.', data: { servicio: service } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/services/:id  (Admin - soft delete)
 */
const remove = async (req, res, next) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Servicio no encontrado.' });
    await service.update({ activo: false });
    res.json({ success: true, message: 'Servicio eliminado.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove };
