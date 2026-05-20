const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Barber = sequelize.define('Barber', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'usuarios', key: 'id' },
  },
  especialidad: {
    type: DataTypes.STRING(200),
    allowNull: true,
    defaultValue: 'Cortes clásicos',
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  foto: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  horarioInicio: {
    type: DataTypes.STRING(5),
    defaultValue: '08:00',
    allowNull: false,
  },
  horarioFin: {
    type: DataTypes.STRING(5),
    defaultValue: '18:00',
    allowNull: false,
  },
  diasLaborales: {
    type: DataTypes.STRING(50),
    defaultValue: '1,2,3,4,5,6',
    allowNull: false,
    comment: 'Dias de semana separados por coma: 0=Domingo, 1=Lunes...',
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'barberos',
});

module.exports = Barber;
