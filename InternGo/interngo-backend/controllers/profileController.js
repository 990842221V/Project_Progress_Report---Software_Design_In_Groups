const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const StudentProfile = require('../models/StudentProfile');
const StudentDocument = require('../models/StudentDocument');
const User = require('../models/User');
const Notification = require('../models/Notification');

// --- GET AVAILABLE UNIVERSITIES (FROM ADMIN CAMPUSES) ---
exports.getUniversities = async (req, res) => {
  try {
    const admins = await User.findAll({
      where: {
        role: 'admin',
        campusName: { [Op.ne]: null }
      },
      attributes: ['campusName']
    });

    const seen = new Map();
    admins.forEach((admin) => {
      const trimmed = (admin.campusName || '').trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.set(trimmed.toLowerCase(), trimmed);
      }
    });

    const universities = Array.from(seen.values()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );

    res.json(universities);
  } catch (error) {
    console.error('Error fetching universities:', error);
    res.status(500).json({ error: 'Server error while fetching universities' });
  }
};

// --- UPDATE OR CREATE PROFILE ---
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      fullName,
      firstName,
      lastName,
      phone,
      university,
      registrationNumber,
      major,
      gpa,
      graduationDate,
      skills,
      experience,
      bio,
      education
    } = req.body;

    const cleanUniversity = university !== undefined ? String(university || '').trim() : undefined;
    const cleanRegNumber = registrationNumber !== undefined ? String(registrationNumber || '').trim() : undefined;

    let profile = await StudentProfile.findOne({ where: { userId } });

    const effectiveUni = cleanUniversity !== undefined ? cleanUniversity : (profile?.university || '').trim();
    const effectiveReg = cleanRegNumber !== undefined ? cleanRegNumber : (profile?.registrationNumber || '').trim();

    // Uniqueness check on (university, registrationNumber) across student profiles
    if (effectiveUni && effectiveReg) {
      const duplicate = await StudentProfile.findOne({
        where: {
          userId: { [Op.ne]: userId },
          [Op.and]: [
            sequelize.where(sequelize.fn('LOWER', sequelize.col('university')), effectiveUni.toLowerCase()),
            sequelize.where(sequelize.fn('LOWER', sequelize.col('registrationNumber')), effectiveReg.toLowerCase())
          ]
        }
      });

      if (duplicate) {
        return res.status(400).json({
          error: 'This registration number is already registered under the selected university.'
        });
      }
    }

    const combinedName = fullName || [firstName, lastName].filter(Boolean).join(' ').trim();
    if (combinedName) {
      await User.update({ fullName: combinedName }, { where: { id: userId } });
    }

    const prevUni = (profile?.university || '').trim().toLowerCase();
    const prevReg = (profile?.registrationNumber || '').trim().toLowerCase();
    const identityChanged =
      !!profile &&
      ((cleanUniversity !== undefined && cleanUniversity.toLowerCase() !== prevUni) ||
        (cleanRegNumber !== undefined && cleanRegNumber.toLowerCase() !== prevReg));

    let approvalReset = false;
    const profilePayload = {
      phone,
      university: cleanUniversity !== undefined ? cleanUniversity : profile?.university,
      registrationNumber: cleanRegNumber !== undefined ? cleanRegNumber : profile?.registrationNumber,
      major,
      gpa,
      graduationDate,
      skills,
      experience,
      bio,
      education
    };

    if (identityChanged && profile.universityApprovalStatus !== 'pending') {
      profilePayload.universityApprovalStatus = 'pending';
      profilePayload.universityApprovalNote = null;
      profilePayload.approvedByAdminId = null;
      profilePayload.approvedAt = null;
      approvalReset = true;
    }

    if (profile) {
      profile = await profile.update(profilePayload);
    } else {
      profile = await StudentProfile.create({
        userId,
        ...profilePayload,
        universityApprovalStatus: 'pending'
      });
    }

    // Notify campus admin(s) when a student sets or updates university/registration details
    if (effectiveUni && effectiveReg && (!prevUni || !prevReg || identityChanged)) {
      const campusAdmins = await User.findAll({
        where: {
          role: 'admin',
          [Op.and]: [
            sequelize.where(sequelize.fn('LOWER', sequelize.col('campusName')), effectiveUni.toLowerCase())
          ]
        },
        attributes: ['id']
      });
      const studentUser = await User.findByPk(userId, { attributes: ['fullName'] });
      for (const admin of campusAdmins) {
        await Notification.create({
          userId: admin.id,
          title: 'Student Verification Pending',
          message: `${studentUser?.fullName || 'A student'} (${effectiveReg}) selected ${effectiveUni} and is awaiting approval.`,
          type: 'info',
          link: `/admin/students/${userId}`
        });
      }
    }

    const updatedUser = await User.findByPk(userId, {
      attributes: ['id', 'fullName', 'email', 'role']
    });

    res.json({
      message: approvalReset
        ? 'Profile updated. Because your university or registration number changed, your university approval was reset to Pending.'
        : 'Profile updated successfully!',
      approvalReset,
      profile,
      user: updatedUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating profile' });
  }
};

// --- UPLOAD A DOCUMENT (CV/Resume) ---
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `https://interngo-backend-70jc.onrender.com/uploads/${req.file.filename}`;

    const newDoc = await StudentDocument.create({
      studentId: req.user.id,
      name: req.file.originalname,
      fileUrl,
      verified: false,
      status: 'pending'
    });

    res.status(201).json({ message: 'Document uploaded successfully!', document: newDoc });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during file upload' });
  }
};

// --- GET ALL DOCUMENTS FOR STUDENT ---
exports.getDocuments = async (req, res) => {
  try {
    const documents = await StudentDocument.findAll({
      where: { studentId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Server error while fetching documents' });
  }
};

// --- DELETE A DOCUMENT ---
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await StudentDocument.findOne({
      where: { id, studentId: req.user.id }
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    if (doc.fileUrl && doc.fileUrl.includes('/uploads/')) {
      const filename = doc.fileUrl.split('/uploads/')[1];
      if (filename) {
        const filePath = path.join(__dirname, '..', 'uploads', path.basename(filename));
        if (fs.existsSync(filePath)) {
          fs.unlink(filePath, (err) => {
            if (err) console.error('Failed to unlink file:', err);
          });
        }
      }
    }

    await doc.destroy();
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Server error while deleting document' });
  }
};

// --- GET STUDENT PROFILE ---
exports.getProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    res.json(profile || {});
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- UPLOAD PROFILE PHOTO (AVATAR) ---
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const fileUrl = `https://interngo-backend-70jc.onrender.com/uploads/${req.file.filename}`;

    let profile = await StudentProfile.findOne({ where: { userId: req.user.id } });

    if (profile) {
      profile.avatarUrl = fileUrl;
      await profile.save();
    } else {
      profile = await StudentProfile.create({ userId: req.user.id, avatarUrl: fileUrl });
    }

    res.json({ message: 'Profile photo updated successfully!', avatarUrl: fileUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during avatar upload' });
  }
};
