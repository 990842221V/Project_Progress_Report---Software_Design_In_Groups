const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CompanyProfile = sequelize.define('CompanyProfile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  hrId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true // One HR has one company profile
  },
  name: { type: DataTypes.STRING },
  industry: { type: DataTypes.STRING },
  founded: { type: DataTypes.STRING },
  size: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  website: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  mission: { type: DataTypes.TEXT },
  values: { type: DataTypes.JSON },
  departments: { type: DataTypes.JSON },
  benefits: { type: DataTypes.JSON },
  logo_url: { type: DataTypes.STRING }
}, {
  tableName: 'company_profiles',
  timestamps: true,
});

module.exports = CompanyProfile;