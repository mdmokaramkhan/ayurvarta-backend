const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class HealthGoal extends Model {}

HealthGoal.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT },
    category: {
      type: DataTypes.ENUM('weight_management', 'fitness', 'nutrition', 'mental_health', 'sleep', 'medication', 'lifestyle', 'custom'),
      allowNull: false,
    },
    target_value: { type: DataTypes.DECIMAL(10, 2) },
    target_unit: { type: DataTypes.STRING(50) },
    current_value: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    target_date: { type: DataTypes.DATEONLY },
    priority: { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
    status: { type: DataTypes.ENUM('active', 'paused', 'completed', 'cancelled'), defaultValue: 'active' },
    is_recurring: { type: DataTypes.BOOLEAN, defaultValue: false },
    recurrence_pattern: { type: DataTypes.ENUM('daily', 'weekly', 'monthly'), defaultValue: 'daily' },
    created_by_doctor: { type: DataTypes.UUID, allowNull: true },
    related_booking_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'HealthGoal', tableName: 'health_goals' }
);

module.exports = HealthGoal;

