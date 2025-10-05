const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class TimeSlot extends Model {}

TimeSlot.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    doctor_id: { type: DataTypes.UUID, allowNull: false },
    slot_date: { type: DataTypes.DATEONLY, allowNull: false },
    slot_time: { type: DataTypes.TIME, allowNull: false },
    is_booked: { type: DataTypes.BOOLEAN, defaultValue: false },
    booking_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'TimeSlot', tableName: 'time_slots', timestamps: true, updatedAt: false }
);

module.exports = TimeSlot;

