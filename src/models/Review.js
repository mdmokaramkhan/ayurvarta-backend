const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class Review extends Model {}

Review.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    booking_id: { type: DataTypes.UUID, allowNull: false },
    patient_id: { type: DataTypes.UUID, allowNull: false },
    doctor_id: { type: DataTypes.UUID, allowNull: false },
    rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
    review_text: { type: DataTypes.TEXT },
  },
  { sequelize, modelName: 'Review', tableName: 'reviews' }
);

module.exports = Review;

