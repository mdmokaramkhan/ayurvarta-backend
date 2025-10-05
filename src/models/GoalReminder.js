const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class GoalReminder extends Model {}

GoalReminder.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    goal_id: { type: DataTypes.UUID, allowNull: false },
    reminder_time: { type: DataTypes.TIME, allowNull: false },
    days_of_week: { type: DataTypes.JSON, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    message: { type: DataTypes.TEXT },
  },
  { sequelize, modelName: 'GoalReminder', tableName: 'goal_reminders', timestamps: true, updatedAt: false }
);

module.exports = GoalReminder;

