const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Achievement extends Model {}

Achievement.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT },
    icon: { type: DataTypes.STRING(100) },
    badge_color: { type: DataTypes.STRING(7) },
    criteria: { type: DataTypes.JSON },
    points: { type: DataTypes.INTEGER, defaultValue: 0 },
    rarity: { type: DataTypes.ENUM('common', 'rare', 'epic', 'legendary'), defaultValue: 'common' },
  },
  { sequelize, modelName: 'Achievement', tableName: 'achievements' }
);

module.exports = Achievement;

