const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class OtpCode extends Model {}

OtpCode.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    phone_number: { type: DataTypes.STRING(20), allowNull: false },
    code: { type: DataTypes.STRING(6), allowNull: false },
    purpose: { type: DataTypes.ENUM('login', 'signup'), allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    consumed: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { sequelize, modelName: 'OtpCode', tableName: 'otp_codes', indexes: [{ fields: ['phone_number'] }, { fields: ['expires_at'] }] }
);

module.exports = OtpCode;

