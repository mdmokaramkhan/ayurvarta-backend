const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Patient extends Model {}

Patient.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false, unique: true },
    doctor_id: { type: DataTypes.UUID, allowNull: true },
    weight_kg: { type: DataTypes.DECIMAL(6, 2), allowNull: true },
    height_cm: { type: DataTypes.DECIMAL(6, 2), allowNull: true },
    bmi: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    assessment_data: { type: DataTypes.JSON, allowNull: true },
    allergies: { type: DataTypes.TEXT, allowNull: true },
    diseases: { type: DataTypes.TEXT, allowNull: true },
    diet_preferences: { type: DataTypes.TEXT, allowNull: true },
    location: { type: DataTypes.STRING(255), allowNull: true },
  },
  { sequelize, modelName: 'Patient', tableName: 'patients' }
);

module.exports = Patient;



