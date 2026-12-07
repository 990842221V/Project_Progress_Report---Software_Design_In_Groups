const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const UserSettings = require('../models/UserSettings');
const User = require('../models/User');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const StudentDocument = require('../models/StudentDocument');
const Feedback = require('../models/Feedback');
const Message = require('../models/Message');
const SavedInternship = require('../models/SavedInternship');
const Notification = require('../models/Notification');
const CompanyProfile = require('../models/CompanyProfile');
const Internship = require('../models/Internship');
const DailyLog = require('../models/DailyLog');

exports.getSettings = async (req, res) => {
  try {
    const settings = await UserSettings.findOne({ where: { userId: req.user.id } });
    res.json(settings || { preferences: {} });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.saveSettings = async (req, res) => {
  try {
    const incomingPrefs = req.body.preferences || {};
    const existing = await UserSettings.findOne({ where: { userId: req.user.id } });
    const mergedPrefs = { ...(existing?.preferences || {}), ...incomingPrefs };

    const [settings] = await UserSettings.upsert({
      userId: req.user.id,
      preferences: mergedPrefs
    });
    res.json(settings);
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (currentPassword) {
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Server error changing password' });
  }
};

exports.deleteAccount = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user.id;

    await DailyLog.destroy({
      where: { [Op.or]: [{ studentId: userId }, { hrId: userId }] },
      transaction: t
    });
    await Message.destroy({
      where: { [Op.or]: [{ senderId: userId }, { receiverId: userId }] },
      transaction: t
    });
    await Notification.destroy({ where: { userId }, transaction: t });
    await SavedInternship.destroy({ where: { studentId: userId }, transaction: t });
    await Feedback.destroy({ where: { studentId: userId }, transaction: t });
    await Application.destroy({ where: { studentId: userId }, transaction: t });
    await StudentDocument.destroy({ where: { studentId: userId }, transaction: t });
    await StudentProfile.destroy({ where: { userId }, transaction: t });
    await CompanyProfile.destroy({ where: { hrId: userId }, transaction: t });
    await UserSettings.destroy({ where: { userId }, transaction: t });

    const postedInternships = await Internship.findAll({
      where: { hrId: userId },
      attributes: ['id'],
      transaction: t
    });
    const internshipIds = postedInternships.map(i => i.id);
    if (internshipIds.length > 0) {
      await DailyLog.destroy({ where: { internshipId: internshipIds }, transaction: t });
      await Application.destroy({ where: { internshipId: internshipIds }, transaction: t });
      await SavedInternship.destroy({ where: { internshipId: internshipIds }, transaction: t });
      await Feedback.destroy({ where: { internshipId: internshipIds }, transaction: t });
      await Internship.destroy({ where: { id: internshipIds }, transaction: t });
    }

    await User.destroy({ where: { id: userId }, transaction: t });
    await t.commit();

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    await t.rollback();
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Server error deleting account' });
  }
};
