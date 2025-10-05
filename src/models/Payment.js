const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Payment extends Model {}

Payment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    booking_id: { type: DataTypes.UUID, allowNull: false },
    patient_id: { type: DataTypes.UUID, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(3), defaultValue: 'USD' },
    payment_method: { type: DataTypes.ENUM('card', 'wallet', 'upi', 'bank_transfer') },
    payment_gateway_id: { type: DataTypes.STRING(255) },
    transaction_id: { type: DataTypes.STRING(255), unique: true },
    status: { type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'), defaultValue: 'pending' },
  },
  { sequelize, modelName: 'Payment', tableName: 'payments' }
);

module.exports = Payment;

