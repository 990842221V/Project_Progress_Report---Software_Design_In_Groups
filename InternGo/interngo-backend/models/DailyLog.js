const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DailyLog = sequelize.define('DailyLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  applicationId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  internshipId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  hrId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  logDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  tasks: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  hoursWorked: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: true,
    defaultValue: 8,
  },
  attendanceStatus: {
    type: DataTypes.ENUM('Present', 'Remote', 'Absent'),
    allowNull: false,
    defaultValue: 'Present',
  },
  hrRemarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  adminFeedback: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  adminFeedbackBy: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  adminFeedbackAt: {
    type: DataTypes.DATE,
    allowNull: true,
  }
}, {
  tableName: 'daily_logs',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['applicationId', 'logDate']
    }
  ]
});

module.exports = DailyLog;
