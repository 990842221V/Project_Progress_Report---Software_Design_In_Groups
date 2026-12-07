const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Internship = sequelize.define('Internship', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: { type: DataTypes.STRING, allowNull: false },
  companyName: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  type: { type: DataTypes.STRING }, // e.g., Remote, On-site, Hybrid
  salary: { type: DataTypes.STRING },
  duration: { type: DataTypes.STRING },
  deadline: { type: DataTypes.DATE },
  description: { type: DataTypes.TEXT },
  requirements: { type: DataTypes.JSON }, // Will store an array of requirements
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
}, {
  tableName: 'internships',
  timestamps: true,
});

module.exports = Internship;