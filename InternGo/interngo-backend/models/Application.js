const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Screening', 'Interview', 'Accepted', 'Rejected'),
    defaultValue: 'Pending',
  }
}, {
  tableName: 'applications',
  timestamps: true,
});

module.exports = Application;