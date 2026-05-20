const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  clienteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'usuarios', key: 'id' },
  },
  barberoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'barberos', key: 'id' },
  },
  servicioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'servicios', key: 'id' },
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: 'Fecha de la cita YYYY-MM-DD',
  },
  horaInicio: {
    type: DataTypes.STRING(5),
    allowNull: false,
    comment: 'Hora de inicio HH:mm',
  },
  horaFin: {
    type: DataTypes.STRING(5),
    allowNull: false,
    comment: 'Hora de fin calculada HH:mm',
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'confirmada', 'en_progreso', 'completada', 'cancelada'),
    defaultValue: 'pendiente',
  },
  notas: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  precioFinal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
}, {
  tableName: 'citas',
});

module.exports = Appointment;
