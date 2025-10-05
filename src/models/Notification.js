const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Notification extends Model {}

Notification.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: { type: DataTypes.ENUM('booking', 'reminder', 'cancellation', 'general'), allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
    related_booking_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'Notification', tableName: 'notifications', timestamps: true, updatedAt: false }
);

module.exports = Notification;

