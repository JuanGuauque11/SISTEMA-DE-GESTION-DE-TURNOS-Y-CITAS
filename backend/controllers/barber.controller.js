const { validationResult } = require('express-validator');
const { Barber, User } = require('../models');

const barberIncludes = [{ model: User, as: 'usuario', attributes: ['id', 'nombre', 'email', 'telefono'] }];

/**
 * GET /api/barbers
 */
const getAll = async (req, res, next) => {
  try {
    const barbers = await Barber.findAll({ where: { activo: true }, include: barberIncludes });
    res.json({ success: true, data: { total: barbers.length, barberos: barbers } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/barbers/:id
 */
const getById = async (req, res, next) => {
  try {
    const barber = await Barber.findByPk(req.params.id, { include: barberIncludes });
    if (!barber) return res.status(404).json({ success: false, message: 'Barbero no encontrado.' });
    res.json({ success: true, data: { barbero: barber } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/barbers/:id
 */
const update = async (req, res, next) => {
  try {
    const barber = await Barber.findByPk(req.params.id);
    if (!barber) return res.status(404).json({ success: false, message: 'Barbero no encontrado.' });

    // Solo el propio barbero o el admin pueden actualizar
    if (req.user.rol === 'barbero' && barber.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' });
    }

    const { especialidad, descripcion, foto, horarioInicio, horarioFin, diasLaborales } = req.body;
    await barber.update({ especialidad, descripcion, foto, horarioInicio, horarioFin, diasLaborales });

    const updated = await Barber.findByPk(barber.id, { include: barberIncludes });
    res.json({ success: true, message: 'Perfil de barbero actualizado.', data: { barbero: updated } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/barbers/:id/toggle-status
 */
const toggleStatus = async (req, res, next) => {
  try {
    const barber = await Barber.findByPk(req.params.id, { include: barberIncludes });
    if (!barber) return res.status(404).json({ success: false, message: 'Barbero no encontrado.' });

    // Desactivar/activar el usuario asociado al barbero
    const nuevoEstado = !barber.activo;
    await barber.update({ activo: nuevoEstado });
    await User.update({ activo: nuevoEstado }, { where: { id: barber.userId } });

    const accion = nuevoEstado ? 'activado' : 'desactivado';
    res.json({ success: true, message: `Barbero ${accion} correctamente.`, data: { barbero: barber, activo: nuevoEstado } });
  } catch (error) {
    next(error);
  }
};
module.exports = { getAll, getById, update, toggleStatus };
