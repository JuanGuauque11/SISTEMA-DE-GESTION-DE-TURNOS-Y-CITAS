const User = require('./User');
const Barber = require('./Barber');
const Service = require('./Service');
const Appointment = require('./Appointment');

// ── Asociaciones ──────────────────────────────────────────────
// Un barbero pertenece a un usuario
Barber.belongsTo(User, { foreignKey: 'userId', as: 'usuario' });
User.hasOne(Barber, { foreignKey: 'userId', as: 'perfilBarbero' });

// Una cita pertenece a un cliente (User)
Appointment.belongsTo(User, { foreignKey: 'clienteId', as: 'cliente' });
User.hasMany(Appointment, { foreignKey: 'clienteId', as: 'citas' });

// Una cita pertenece a un barbero
Appointment.belongsTo(Barber, { foreignKey: 'barberoId', as: 'barbero' });
Barber.hasMany(Appointment, { foreignKey: 'barberoId', as: 'citas' });

// Una cita pertenece a un servicio
Appointment.belongsTo(Service, { foreignKey: 'servicioId', as: 'servicio' });
Service.hasMany(Appointment, { foreignKey: 'servicioId', as: 'citas' });

module.exports = { User, Barber, Service, Appointment };
