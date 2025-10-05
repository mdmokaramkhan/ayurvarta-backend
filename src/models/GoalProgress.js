const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class GoalProgress extends Model {}

GoalProgress.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    goal_id: { type: DataTypes.UUID, allowNull: false },
    recorded_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    notes: { type: DataTypes.TEXT },
    recorded_date: { type: DataTypes.DATEONLY, allowNull: false },
    mood_rating: { type: DataTypes.INTEGER, validate: { min: 1, max: 5 } },
  },
  { sequelize, modelName: 'GoalProgress', tableName: 'goal_progress', timestamps: true, updatedAt: false }
);

module.exports = GoalProgress;

