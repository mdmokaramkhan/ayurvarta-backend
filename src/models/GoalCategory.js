const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class GoalCategory extends Model {}

GoalCategory.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    icon: { type: DataTypes.STRING(100) },
    color: { type: DataTypes.STRING(7) },
    is_custom: { type: DataTypes.BOOLEAN, defaultValue: false },
    created_by_user: { type: DataTypes.UUID, allowNull: true },
  },
  { sequelize, modelName: 'GoalCategory', tableName: 'goal_categories' }
);

module.exports = GoalCategory;

