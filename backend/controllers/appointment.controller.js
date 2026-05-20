const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Appointment, User, Barber, Service } = require('../models');

// Atributos públicos para incluir en respuestas
const appointmentIncludes = [
  { model: User,    as: 'cliente', attributes: ['id', 'nombre', 'email', 'telefono'] },
  { model: Barber,  as: 'barbero', include: [{ model: User, as: 'usuario', attributes: ['id', 'nombre'] }] },
  { model: Service, as: 'servicio' },
];

/**
 * GET /api/appointments
 * Admin: todas | Cliente: solo las suyas | Barbero: las de su agenda
 */
const getAll = async (req, res, next) => {
  try {
    const { fecha, estado, barberoId } = req.query;
    const where = {};

    if (req.user.rol === 'cliente') where.clienteId = req.user.id;
    if (req.user.rol === 'barbero') {
      const barber = await Barber.findOne({ where: { userId: req.user.id } });
      if (barber) where.barberoId = barber.id;
    }

    if (fecha)     where.fecha = fecha;
    if (estado)    where.estado = estado;
    if (barberoId && req.user.rol === 'admin') where.barberoId = barberoId;

    const appointments = await Appointment.findAll({
      where,
      include: appointmentIncludes,
      order: [['fecha', 'ASC'], ['horaInicio', 'ASC']],
    });

    res.json({ success: true, data: { total: appointments.length, citas: appointments } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/appointments/:id
 */
const getById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, { include: appointmentIncludes });
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Cita no encontrada.' });
    }

    // Verificar que el cliente solo vea sus citas
    if (req.user.rol === 'cliente' && appointment.clienteId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' });
    }

    res.json({ success: true, data: { cita: appointment } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/appointments
 */
const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Datos inválidos', errors: errors.array() });
    }

    const { barberoId, servicioId, fecha, horaInicio, notas } = req.body;
    const clienteId = req.user.rol === 'cliente' ? req.user.id : req.body.clienteId;

    // Obtener duración del servicio
    const service = await Service.findByPk(servicioId);
    if (!service || !service.activo) {
      return res.status(404).json({ success: false, message: 'Servicio no encontrado o inactivo.' });
    }

    const barber = await Barber.findByPk(barberoId);
    if (!barber || !barber.activo) {
      return res.status(404).json({ success: false, message: 'Barbero no encontrado o inactivo.' });
    }

    // Calcular hora de fin
    const [h, m] = horaInicio.split(':').map(Number);
    const totalMinutes = h * 60 + m + service.duracionMin;
    const horaFin = `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;

    // Verificar disponibilidad (sin solapamiento)
    const conflict = await Appointment.findOne({
      where: {
        barberoId,
        fecha,
        estado: { [Op.notIn]: ['cancelada'] },
        [Op.or]: [
          { horaInicio: { [Op.lt]: horaFin }, horaFin: { [Op.gt]: horaInicio } },
        ],
      },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `El barbero no está disponible en ese horario. Conflicto con cita a las ${conflict.horaInicio}.`,
      });
    }

    const appointment = await Appointment.create({
      clienteId,
      barberoId,
      servicioId,
      fecha,
      horaInicio,
      horaFin,
      notas,
      precioFinal: service.precio,
    });

    const full = await Appointment.findByPk(appointment.id, { include: appointmentIncludes });

    res.status(201).json({ success: true, message: 'Cita agendada exitosamente.', data: { cita: full } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/appointments/:id
 */
const update = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Cita no encontrada.' });
    }

    // Solo admin o el cliente dueño pueden modificar
    if (req.user.rol === 'cliente' && appointment.clienteId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' });
    }

    // Si ya está completada o cancelada, no se puede modificar
    if (['completada', 'cancelada'].includes(appointment.estado)) {
      return res.status(400).json({ success: false, message: `No se puede modificar una cita ${appointment.estado}.` });
    }

    const { estado, notas, fecha, horaInicio } = req.body;
    await appointment.update({ estado, notas, fecha, horaInicio });

    const updated = await Appointment.findByPk(appointment.id, { include: appointmentIncludes });
    res.json({ success: true, message: 'Cita actualizada.', data: { cita: updated } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/appointments/:id  (cancelar)
 */
const cancel = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Cita no encontrada.' });
    }

    if (req.user.rol === 'cliente' && appointment.clienteId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' });
    }

    if (appointment.estado === 'cancelada') {
      return res.status(400).json({ success: false, message: 'La cita ya está cancelada.' });
    }

    await appointment.update({ estado: 'cancelada' });
    res.json({ success: true, message: 'Cita cancelada exitosamente.' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/appointments/availability
 * Retorna los horarios disponibles de un barbero en una fecha
 */
const getAvailability = async (req, res, next) => {
  try {
    const { barberoId, fecha, servicioId } = req.query;

    if (!barberoId || !fecha) {
      return res.status(400).json({ success: false, message: 'barberoId y fecha son requeridos.' });
    }

    const barber = await Barber.findByPk(barberoId);
    if (!barber) return res.status(404).json({ success: false, message: 'Barbero no encontrado.' });

    let duracion = 30;
    if (servicioId) {
      const service = await Service.findByPk(servicioId);
      if (service) duracion = service.duracionMin;
    }

    // Citas existentes del barbero en esa fecha
    const existing = await Appointment.findAll({
      where: { barberoId, fecha, estado: { [Op.notIn]: ['cancelada'] } },
      attributes: ['horaInicio', 'horaFin'],
    });

    // Generar slots de 30 min dentro del horario laboral
    const slots = [];
    const [startH, startM] = barber.horarioInicio.split(':').map(Number);
    const [endH, endM] = barber.horarioFin.split(':').map(Number);
    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;

    for (let t = startTotal; t + duracion <= endTotal; t += 30) {
      const slotStart = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
      const slotEnd = `${String(Math.floor((t + duracion) / 60)).padStart(2, '0')}:${String((t + duracion) % 60).padStart(2, '0')}`;

      const isBusy = existing.some((a) => a.horaInicio < slotEnd && a.horaFin > slotStart);
      slots.push({ horaInicio: slotStart, horaFin: slotEnd, disponible: !isBusy });
    }

    res.json({ success: true, data: { fecha, duracionMin: duracion, slots } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, cancel, getAvailability };
