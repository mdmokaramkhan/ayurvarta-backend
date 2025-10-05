const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class PointTransaction extends Model {}

PointTransaction.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    points_change: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(255), allowNull: false },
    related_goal_id: { type: DataTypes.UUID, allowNull: true },
    related_achievement_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'PointTransaction', tableName: 'point_transactions', timestamps: true, updatedAt: false }
);

module.exports = PointTransaction;

