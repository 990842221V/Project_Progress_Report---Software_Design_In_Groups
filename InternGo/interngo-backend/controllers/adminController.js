const { Op } = require('sequelize');
const sequelize = require('../config/database');
const User = require('../models/User');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const StudentDocument = require('../models/StudentDocument');
const CompanyProfile = require('../models/CompanyProfile');
const Feedback = require('../models/Feedback');
const Message = require('../models/Message');
const SavedInternship = require('../models/SavedInternship');
const Notification = require('../models/Notification');
const UserSettings = require('../models/UserSettings');
const DailyLog = require('../models/DailyLog');

const getAdminCampus = async (adminId) => {
  const admin = await User.findByPk(adminId, { attributes: ['id', 'campusName'] });
  return (admin?.campusName || '').trim();
};

const isSameCampus = (a, b) => {
  if (!a || !b) return false;
  return a.trim().toLowerCase() === b.trim().toLowerCase();
};

// --- ADMIN CAMPUS SETTINGS ---
exports.getCampus = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    res.json({ campusName });
  } catch (error) {
    console.error('Error fetching admin campus:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateCampus = async (req, res) => {
  try {
    const campusName = (req.body.campusName || '').trim();
    if (!campusName) {
      return res.status(400).json({ error: 'University / Campus name is required.' });
    }

    const admin = await User.findByPk(req.user.id);
    if (!admin) return res.status(404).json({ error: 'Admin account not found' });

    admin.campusName = campusName;
    await admin.save();

    const existingSettings = await UserSettings.findOne({ where: { userId: req.user.id } });
    const mergedPrefs = { ...(existingSettings?.preferences || {}), campusName };
    await UserSettings.upsert({ userId: req.user.id, preferences: mergedPrefs });

    res.json({ message: 'University / Campus name saved successfully!', campusName });
  } catch (error) {
    console.error('Error updating admin campus:', error);
    res.status(500).json({ error: 'Server error while saving campus name' });
  }
};

// --- ADMIN STATS & ANALYTICS ---
exports.getStats = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);

    const [
      users,
      internships,
      applications,
      documents,
      feedbacks,
      campusStudents,
      dailyLogs
    ] = await Promise.all([
      User.findAll({ attributes: ['id', 'fullName', 'email', 'role', 'campusName', 'createdAt'], order: [['createdAt', 'DESC']] }),
      Internship.findAll({ attributes: ['id', 'title', 'companyName', 'department', 'type', 'isActive', 'createdAt'] }),
      Application.findAll({ attributes: ['id', 'status', 'createdAt'] }),
      StudentDocument.findAll({
        include: [{
          model: User,
          attributes: ['id'],
          include: [{ model: StudentProfile, as: 'profile', attributes: ['university'] }]
        }]
      }),
      Feedback.findAll({ attributes: ['id', 'rating', 'status'] }),
      campusName
        ? User.findAll({
            where: { role: 'student' },
            attributes: ['id', 'fullName', 'email', 'createdAt'],
            include: [{
              model: StudentProfile,
              as: 'profile',
              required: true,
              where: sequelize.where(sequelize.fn('LOWER', sequelize.col('profile.university')), campusName.toLowerCase()),
              attributes: ['university', 'registrationNumber', 'universityApprovalStatus']
            }],
            order: [['createdAt', 'DESC']]
          })
        : Promise.resolve([]),
      campusName
        ? DailyLog.findAll({
            include: [{
              model: User,
              as: 'student',
              required: true,
              attributes: ['id'],
              include: [{
                model: StudentProfile,
                as: 'profile',
                required: true,
                where: sequelize.where(sequelize.fn('LOWER', sequelize.col('student->profile.university')), campusName.toLowerCase()),
                attributes: ['university']
              }]
            }],
            attributes: ['id', 'adminFeedback']
          })
        : Promise.resolve([])
    ]);

    const roleCounts = {
      student: users.filter(u => u.role === 'student').length,
      hr: users.filter(u => u.role === 'hr').length,
      admin: users.filter(u => u.role === 'admin').length
    };

    const campusDocs = campusName
      ? documents.filter(d => isSameCampus(d.User?.profile?.university, campusName))
      : [];

    const appByStatus = {
      Pending: applications.filter(a => a.status === 'Pending').length,
      Screening: applications.filter(a => a.status === 'Screening').length,
      Interview: applications.filter(a => a.status === 'Interview').length,
      Accepted: applications.filter(a => a.status === 'Accepted').length,
      Rejected: applications.filter(a => a.status === 'Rejected').length
    };

    const docStats = {
      total: campusDocs.length,
      pending: campusDocs.filter(d => d.status === 'pending' || (!d.verified && d.status !== 'rejected')).length,
      verified: campusDocs.filter(d => d.status === 'verified' || d.verified).length,
      rejected: campusDocs.filter(d => d.status === 'rejected').length
    };

    const departmentCounts = {};
    const typeCounts = {};
    internships.forEach(job => {
      const dept = job.department || 'General';
      const workType = job.type || 'Other';
      departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
      typeCounts[workType] = (typeCounts[workType] || 0) + 1;
    });

    const avgRating = feedbacks.length
      ? Number((feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1))
      : 0;

    const pendingStudentApprovals = campusStudents.filter(
      s => (s.profile?.universityApprovalStatus || 'pending') === 'pending'
    ).length;

    const approvedCampusStudents = campusStudents.filter(
      s => s.profile?.universityApprovalStatus === 'approved'
    ).length;

    const pendingDailyFeedback = dailyLogs.filter(l => !l.adminFeedback).length;

    res.json({
      campusName: campusName || null,
      totals: {
        users: users.length,
        students: campusStudents.length,
        allStudents: roleCounts.student,
        approvedStudents: approvedCampusStudents,
        pendingStudentApprovals,
        companies: roleCounts.hr,
        hr: roleCounts.hr,
        admins: roleCounts.admin,
        internships: internships.length,
        activeInternships: internships.filter(i => i.isActive !== false).length,
        applications: applications.length,
        pendingVerifications: docStats.pending,
        dailyLogsCount: dailyLogs.length,
        pendingDailyFeedback,
        feedbackCount: feedbacks.length,
        avgRating
      },
      appByStatus,
      docStats,
      departmentCounts,
      typeCounts,
      recentStudents: campusStudents.slice(0, 6)
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- STUDENT MANAGEMENT (SCOPED TO ADMIN'S CAMPUS, NO COMPANIES OR ROLE CHANGES) ---
exports.getCampusStudents = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    if (!campusName) {
      return res.json({ campusName: null, students: [] });
    }

    const students = await User.findAll({
      where: { role: 'student' },
      attributes: ['id', 'fullName', 'email', 'role', 'createdAt'],
      include: [
        {
          model: StudentProfile,
          as: 'profile',
          required: true,
          where: sequelize.where(sequelize.fn('LOWER', sequelize.col('profile.university')), campusName.toLowerCase()),
          attributes: [
            'id', 'university', 'registrationNumber', 'universityApprovalStatus',
            'universityApprovalNote', 'approvedAt', 'major', 'gpa', 'phone', 'avatarUrl'
          ]
        },
        { model: StudentDocument, as: 'documents', attributes: ['id', 'status', 'verified'] },
        { model: Application, as: 'applications', attributes: ['id', 'status'] },
        { model: DailyLog, as: 'studentDailyLogs', attributes: ['id', 'adminFeedback'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ campusName, students });
  } catch (error) {
    console.error('Error fetching campus students:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- STUDENT DETAIL VIEW (PROFILE, DOCUMENTS, APPLICATIONS, DAILY LOGS) ---
exports.getStudentDetails = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    if (!campusName) {
      return res.status(400).json({ error: 'Please set your university/campus name in Admin Settings first.' });
    }

    const { id } = req.params;
    const student = await User.findOne({
      where: { id, role: 'student' },
      attributes: ['id', 'fullName', 'email', 'role', 'createdAt'],
      include: [{ model: StudentProfile, as: 'profile' }]
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (!isSameCampus(student.profile?.university, campusName)) {
      return res.status(403).json({ error: 'You can only view details for students studying in your university.' });
    }

    const [documents, applications, dailyLogs] = await Promise.all([
      StudentDocument.findAll({
        where: { studentId: id },
        order: [['createdAt', 'DESC']]
      }),
      Application.findAll({
        where: { studentId: id },
        include: [{
          model: Internship,
          as: 'internship',
          attributes: ['id', 'title', 'companyName', 'department', 'location', 'type']
        }],
        order: [['createdAt', 'DESC']]
      }),
      DailyLog.findAll({
        where: { studentId: id },
        include: [
          { model: Internship, as: 'internship', attributes: ['id', 'title', 'companyName', 'department'] },
          { model: User, as: 'hr', attributes: ['id', 'fullName', 'email'] },
          { model: User, as: 'feedbackAdmin', attributes: ['id', 'fullName', 'campusName'] }
        ],
        order: [['logDate', 'DESC'], ['createdAt', 'DESC']]
      })
    ]);

    res.json({
      campusName,
      student,
      documents,
      applications,
      dailyLogs
    });
  } catch (error) {
    console.error('Error fetching student details:', error);
    res.status(500).json({ error: 'Server error while fetching student details' });
  }
};

// --- APPROVE OR REJECT STUDENT AS UNIVERSITY STUDENT ---
exports.updateStudentApproval = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    if (!campusName) {
      return res.status(400).json({ error: 'Please set your university/campus name in Admin Settings first.' });
    }

    const { id } = req.params;
    const { status, note } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid approval status' });
    }

    const student = await User.findOne({
      where: { id, role: 'student' },
      include: [{ model: StudentProfile, as: 'profile' }]
    });

    if (!student || !student.profile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    if (!isSameCampus(student.profile.university, campusName)) {
      return res.status(403).json({ error: 'You can only approve students belonging to your university.' });
    }

    if (status === 'approved' && !student.profile.registrationNumber?.trim()) {
      return res.status(400).json({ error: 'Student must add their registration number before approval.' });
    }

    student.profile.universityApprovalStatus = status;
    student.profile.universityApprovalNote = note !== undefined ? (note ? note.trim() : null) : student.profile.universityApprovalNote;
    if (status === 'approved') {
      student.profile.approvedByAdminId = req.user.id;
      student.profile.approvedAt = new Date();
    } else if (status === 'pending') {
      student.profile.approvedByAdminId = null;
      student.profile.approvedAt = null;
    } else {
      student.profile.approvedByAdminId = req.user.id;
      student.profile.approvedAt = null;
    }

    await student.profile.save();

    await Notification.create({
      userId: student.id,
      title:
        status === 'approved'
          ? 'University Verification Approved'
          : status === 'rejected'
            ? 'University Verification Rejected'
            : 'University Verification Reset',
      message:
        status === 'approved'
          ? `Your university (${campusName}) approved your student status. You can now apply for internships!`
          : status === 'rejected'
            ? `Your verification for ${campusName} was rejected.${student.profile.universityApprovalNote ? ` Reason: ${student.profile.universityApprovalNote}` : ''}`
            : `Your verification status for ${campusName} was set back to pending.`,
      type: status === 'approved' ? 'success' : status === 'rejected' ? 'alert' : 'info',
      link: status === 'approved' ? '/student/internship-search' : '/student/profile'
    });

    res.json({ message: `Student ${status} successfully!`, profile: student.profile });
  } catch (error) {
    console.error('Error updating student approval:', error);
    res.status(500).json({ error: 'Server error while updating student approval' });
  }
};

exports.deleteUser = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      await t.rollback();
      return res.status(400).json({ error: 'You cannot delete your own active admin account from here.' });
    }

    const user = await User.findByPk(id, {
      include: [{ model: StudentProfile, as: 'profile', attributes: ['university'] }],
      transaction: t
    });
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'student') {
      const campusName = await getAdminCampus(req.user.id);
      if (campusName && user.profile?.university && !isSameCampus(user.profile.university, campusName)) {
        await t.rollback();
        return res.status(403).json({ error: 'You can only remove students belonging to your university.' });
      }
    }

    await DailyLog.destroy({ where: { [Op.or]: [{ studentId: id }, { hrId: id }] }, transaction: t });
    await Message.destroy({ where: { [Op.or]: [{ senderId: id }, { receiverId: id }] }, transaction: t });
    await Notification.destroy({ where: { userId: id }, transaction: t });
    await SavedInternship.destroy({ where: { studentId: id }, transaction: t });
    await Feedback.destroy({ where: { studentId: id }, transaction: t });
    await Application.destroy({ where: { studentId: id }, transaction: t });
    await StudentDocument.destroy({ where: { studentId: id }, transaction: t });
    await StudentProfile.destroy({ where: { userId: id }, transaction: t });
    await CompanyProfile.destroy({ where: { hrId: id }, transaction: t });
    await UserSettings.destroy({ where: { userId: id }, transaction: t });

    const jobs = await Internship.findAll({ where: { hrId: id }, attributes: ['id'], transaction: t });
    const jobIds = jobs.map(j => j.id);
    if (jobIds.length > 0) {
      await DailyLog.destroy({ where: { internshipId: jobIds }, transaction: t });
      await Application.destroy({ where: { internshipId: jobIds }, transaction: t });
      await SavedInternship.destroy({ where: { internshipId: jobIds }, transaction: t });
      await Feedback.destroy({ where: { internshipId: jobIds }, transaction: t });
      await Internship.destroy({ where: { id: jobIds }, transaction: t });
    }

    await user.destroy({ transaction: t });
    await t.commit();
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    await t.rollback();
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- REGISTERED COMPANIES (SEPARATE FROM USER MANAGEMENT) ---
exports.getAllCompanies = async (req, res) => {
  try {
    const companies = await User.findAll({
      where: { role: 'hr' },
      attributes: ['id', 'fullName', 'email', 'createdAt'],
      include: [
        { model: CompanyProfile, as: 'companyProfile' },
        {
          model: Internship,
          as: 'postedInternships',
          attributes: ['id', 'title', 'isActive'],
          include: [{ model: Application, as: 'applications', attributes: ['id', 'status'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(companies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getCompanyDetails = async (req, res) => {
  try {
    const company = await User.findOne({
      where: { id: req.params.id, role: 'hr' },
      attributes: ['id', 'fullName', 'email', 'createdAt'],
      include: [
        { model: CompanyProfile, as: 'companyProfile' },
        {
          model: Internship,
          as: 'postedInternships',
          include: [{ model: Application, as: 'applications', attributes: ['id', 'status'] }]
        }
      ],
      order: [[{ model: Internship, as: 'postedInternships' }, 'createdAt', 'DESC']]
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Error fetching company details:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- INTERNSHIP MONITORING ---
exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.findAll({
      include: [
        { model: User, as: 'hrUser', attributes: ['id', 'fullName', 'email'] },
        { model: Application, as: 'applications', attributes: ['id', 'status'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(internships);
  } catch (error) {
    console.error('Error fetching internships:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.toggleInternshipStatus = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    internship.isActive = !internship.isActive;
    await internship.save();

    if (internship.hrId) {
      await Notification.create({
        userId: internship.hrId,
        title: 'Internship Status Changed by Admin',
        message: `"${internship.title}" has been marked ${internship.isActive ? 'Active' : 'Closed'} by an administrator.`,
        type: 'info',
        link: '/hr/manage-internships'
      });
    }

    res.json({ message: 'Status updated', internship });
  } catch (error) {
    console.error('Error toggling internship:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- STUDENT DOCUMENT VERIFICATION (SCOPED TO ADMIN'S CAMPUS) ---
exports.getAllDocuments = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    if (!campusName) {
      return res.json([]);
    }

    const documents = await StudentDocument.findAll({
      include: [{
        model: User,
        required: true,
        attributes: ['id', 'fullName', 'email'],
        include: [{
          model: StudentProfile,
          as: 'profile',
          required: true,
          where: sequelize.where(sequelize.fn('LOWER', sequelize.col('User->profile.university')), campusName.toLowerCase()),
          attributes: ['university', 'registrationNumber', 'universityApprovalStatus', 'major', 'gpa']
        }]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.verifyDocument = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    if (!campusName) {
      return res.status(400).json({ error: 'Please set your university/campus name in Admin Settings first.' });
    }

    const { id } = req.params;
    const { status, reviewNotes } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid verification status' });
    }

    const doc = await StudentDocument.findByPk(id, {
      include: [{
        model: User,
        attributes: ['id'],
        include: [{ model: StudentProfile, as: 'profile', attributes: ['university'] }]
      }]
    });
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    if (!isSameCampus(doc.User?.profile?.university, campusName)) {
      return res.status(403).json({ error: 'You can only verify documents for students in your university.' });
    }

    doc.status = status;
    doc.verified = status === 'verified';
    if (reviewNotes !== undefined) doc.reviewNotes = reviewNotes;
    await doc.save();

    const displayName = doc.name.includes('___') ? doc.name.split('___')[1] : doc.name;
    await Notification.create({
      userId: doc.studentId,
      title: `Document ${status === 'verified' ? 'Verified' : status === 'rejected' ? 'Rejected' : 'Pending'}`,
      message: `Your document "${displayName}" was marked as ${status}.${reviewNotes ? ` Note: ${reviewNotes}` : ''}`,
      type: status === 'verified' ? 'success' : status === 'rejected' ? 'alert' : 'info',
      link: '/student/documents'
    });

    res.json({ message: 'Document verification updated', document: doc });
  } catch (error) {
    console.error('Error verifying document:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- APPLICATION REPORTS ---
exports.getAllApplications = async (req, res) => {
  try {
    const campusName = await getAdminCampus(req.user.id);
    const studentInclude = campusName
      ? {
          model: User,
          as: 'student',
          required: true,
          attributes: ['id', 'fullName', 'email'],
          include: [{
            model: StudentProfile,
            as: 'profile',
            required: true,
            where: sequelize.where(sequelize.fn('LOWER', sequelize.col('student->profile.university')), campusName.toLowerCase()),
            attributes: ['university', 'registrationNumber']
          }]
        }
      : { model: User, as: 'student', attributes: ['id', 'fullName', 'email'] };

    const apps = await Application.findAll({
      include: [
        studentInclude,
        { model: Internship, as: 'internship', attributes: ['id', 'title', 'companyName', 'department', 'type'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(apps);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
