const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../db');

class ConsultationBooking extends Model {}

ConsultationBooking.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    patient_id: { type: DataTypes.UUID, allowNull: false },
    doctor_id: { type: DataTypes.UUID, allowNull: false },
    consultation_type: { type: DataTypes.ENUM('video', 'audio', 'chat'), allowNull: false },
    scheduled_date: { type: DataTypes.DATEONLY, allowNull: false },
    scheduled_time: { type: DataTypes.TIME, allowNull: false },
    duration_minutes: { type: DataTypes.INTEGER, defaultValue: 30 },
    status: {
      type: DataTypes.ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'),
      defaultValue: 'scheduled',
    },
    booking_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    patient_notes: { type: DataTypes.TEXT },
    doctor_notes: { type: DataTypes.TEXT },
    prescription: { type: DataTypes.TEXT },
    consultation_fee: { type: DataTypes.DECIMAL(10, 2) },
    payment_status: { type: DataTypes.ENUM('pending', 'paid', 'refunded'), defaultValue: 'pending' },
    video_room_id: { type: DataTypes.STRING(255) },
  },
  { sequelize, modelName: 'ConsultationBooking', tableName: 'consultation_bookings' }
);

module.exports = ConsultationBooking;

