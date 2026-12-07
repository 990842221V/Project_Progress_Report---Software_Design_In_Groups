const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SavedInternship = sequelize.define('SavedInternship', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  internshipId: {
    type: DataTypes.UUID,
    allowNull: false,
  }
}, {
  tableName: 'saved_internships',
  timestamps: true,
});

module.exports = SavedInternship;
