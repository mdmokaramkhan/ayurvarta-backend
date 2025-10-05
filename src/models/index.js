const User = require('./User');
const Doctor = require('./Doctor');
const ConsultationBooking = require('./ConsultationBooking');
const DoctorAvailability = require('./DoctorAvailability');
const TimeSlot = require('./TimeSlot');
const Review = require('./Review');
const Notification = require('./Notification');
const Payment = require('./Payment');
const HealthGoal = require('./HealthGoal');
const GoalProgress = require('./GoalProgress');
const GoalReminder = require('./GoalReminder');
const GoalCategory = require('./GoalCategory');
const Achievement = require('./Achievement');
const UserAchievement = require('./UserAchievement');
const UserPoints = require('./UserPoints');
const PointTransaction = require('./PointTransaction');
const OtpCode = require('./OtpCode');
const Patient = require('./Patient');

// Associations
Doctor.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(Doctor, { foreignKey: 'user_id', as: 'doctor' });

ConsultationBooking.belongsTo(User, { foreignKey: 'patient_id', as: 'patient' });
ConsultationBooking.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
User.hasMany(ConsultationBooking, { foreignKey: 'patient_id', as: 'patientBookings' });
Doctor.hasMany(ConsultationBooking, { foreignKey: 'doctor_id', as: 'doctorBookings' });

DoctorAvailability.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
Doctor.hasMany(DoctorAvailability, { foreignKey: 'doctor_id', as: 'availability' });

TimeSlot.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
Doctor.hasMany(TimeSlot, { foreignKey: 'doctor_id', as: 'timeSlots' });

Review.belongsTo(ConsultationBooking, { foreignKey: 'booking_id', as: 'booking' });
Review.belongsTo(User, { foreignKey: 'patient_id', as: 'patient' });
Review.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
ConsultationBooking.hasOne(Review, { foreignKey: 'booking_id', as: 'review' });

Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });

Payment.belongsTo(ConsultationBooking, { foreignKey: 'booking_id', as: 'booking' });
Payment.belongsTo(User, { foreignKey: 'patient_id', as: 'patient' });
ConsultationBooking.hasOne(Payment, { foreignKey: 'booking_id', as: 'payment' });

Patient.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(Patient, { foreignKey: 'user_id', as: 'patient' });
Patient.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });
Doctor.hasMany(Patient, { foreignKey: 'doctor_id', as: 'patients' });

HealthGoal.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(HealthGoal, { foreignKey: 'user_id', as: 'goals' });
HealthGoal.hasMany(GoalProgress, { foreignKey: 'goal_id', as: 'progress' });
GoalProgress.belongsTo(HealthGoal, { foreignKey: 'goal_id', as: 'goal' });
HealthGoal.hasMany(GoalReminder, { foreignKey: 'goal_id', as: 'reminders' });
GoalReminder.belongsTo(HealthGoal, { foreignKey: 'goal_id', as: 'goal' });

User.hasMany(UserAchievement, { foreignKey: 'user_id', as: 'earnedAchievements' });
UserAchievement.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Achievement.hasMany(UserAchievement, { foreignKey: 'achievement_id', as: 'awarded' });
UserAchievement.belongsTo(Achievement, { foreignKey: 'achievement_id', as: 'achievement' });

User.hasOne(UserPoints, { foreignKey: 'user_id', as: 'points' });
UserPoints.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(PointTransaction, { foreignKey: 'user_id', as: 'pointTransactions' });
PointTransaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Doctor,
  ConsultationBooking,
  DoctorAvailability,
  TimeSlot,
  Review,
  Notification,
  Payment,
  HealthGoal,
  GoalProgress,
  GoalReminder,
  GoalCategory,
  Achievement,
  UserAchievement,
  UserPoints,
  PointTransaction,
  OtpCode,
  Patient,
};

