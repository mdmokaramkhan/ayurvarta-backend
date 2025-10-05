const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class UserAchievement extends Model {}

UserAchievement.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    achievement_id: { type: DataTypes.UUID, allowNull: false },
    earned_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    related_goal_id: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'UserAchievement', tableName: 'user_achievements', timestamps: false }
);

module.exports = UserAchievement;

