const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StudentProfile = sequelize.define('StudentProfile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true
  },
  
  // --- ADDED THIS LINE FOR THE PROFILE PHOTO ---
  avatarUrl: { type: DataTypes.STRING },
  // ---------------------------------------------
  
  phone: { type: DataTypes.STRING },
  university: { type: DataTypes.STRING },
  registrationNumber: { type: DataTypes.STRING },
  universityApprovalStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
  },
  universityApprovalNote: { type: DataTypes.TEXT },
  approvedByAdminId: { type: DataTypes.UUID },
  approvedAt: { type: DataTypes.DATE },
  major: { type: DataTypes.STRING },
  gpa: { type: DataTypes.STRING },
  graduationDate: { type: DataTypes.STRING },
  bio: { type: DataTypes.TEXT },
  education: { type: DataTypes.JSON },
  skills: { type: DataTypes.JSON },
  experience: { type: DataTypes.JSON }
}, {
  tableName: 'student_profiles',
  timestamps: true,
});

module.exports = StudentProfile;