const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class UserPoints extends Model {}

UserPoints.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    points: { type: DataTypes.INTEGER, defaultValue: 0 },
    level: { type: DataTypes.INTEGER, defaultValue: 1 },
    total_points_earned: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { sequelize, modelName: 'UserPoints', tableName: 'user_points' }
);

module.exports = UserPoints;

