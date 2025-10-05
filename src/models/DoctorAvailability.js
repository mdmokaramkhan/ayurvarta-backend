const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class DoctorAvailability extends Model {}

DoctorAvailability.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    doctor_id: { type: DataTypes.UUID, allowNull: false },
    day_of_week: { type: DataTypes.INTEGER, allowNull: false },
    start_time: { type: DataTypes.TIME, allowNull: false },
    end_time: { type: DataTypes.TIME, allowNull: false },
    is_available: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { sequelize, modelName: 'DoctorAvailability', tableName: 'doctor_availability', timestamps: true, updatedAt: false }
);

module.exports = DoctorAvailability;

