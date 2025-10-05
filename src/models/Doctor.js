const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Doctor extends Model {}

Doctor.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    specialization: { type: DataTypes.STRING(255), allowNull: false },
    qualification: { type: DataTypes.TEXT },
    experience_years: { type: DataTypes.INTEGER },
    license_number: { type: DataTypes.STRING(100), unique: true },
    consultation_fee: { type: DataTypes.DECIMAL(10, 2) },
    rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0.0 },
    total_reviews: { type: DataTypes.INTEGER, defaultValue: 0 },
    bio: { type: DataTypes.TEXT },
    is_available: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    clinic_address: { type: DataTypes.TEXT },
    working_hours: { type: DataTypes.JSON },
  },
  { sequelize, modelName: 'Doctor', tableName: 'doctors' }
);

module.exports = Doctor;

