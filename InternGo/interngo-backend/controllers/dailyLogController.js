const { Op } = require('sequelize');
const sequelize = require('../config/database');
const DailyLog = require('../models/DailyLog');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');

// --- HR: GET ACCEPTED INTERNS ---
exports.getHrAcceptedInterns = async (req, res) => {
  try {
    if (req.user.role !== 'hr') {
      return res.status(403).json({ error: 'Only HR managers can access intern logs.' });
    }

    const internships = await Internship.findAll({
      where: { hrId: req.user.id },
      attributes: ['id']
    });
    const internshipIds = internships.map(i => i.id);
    if (internshipIds.length === 0) return res.json([]);

    const acceptedApps = await Application.findAll({
      where: {
        internshipId: internshipIds,
        status: 'Accepted'
      },
      include: [
        {
          model: Internship,
          as: 'internship',
          attributes: ['id', 'title', 'companyName', 'department', 'location', 'type']
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email'],
          include: [
            {
              model: StudentProfile,
              as: 'profile',
              attributes: ['university', 'registrationNumber', 'major', 'avatarUrl']
            }
          ]
        },
        {
          model: DailyLog,
          as: 'dailyLogs',
          attributes: ['id', 'logDate', 'adminFeedback']
        }
      ],
      order: [['updatedAt', 'DESC']]
    });

    res.json(acceptedApps);
  } catch (error) {
    console.error('Error fetching accepted interns:', error);
    res.status(500).json({ error: 'Server error while fetching accepted interns' });
  }
};

// --- HR: GET DAILY LOGS ---
exports.getHrDailyLogs = async (req, res) => {
  try {
    if (req.user.role !== 'hr') {
      return res.status(403).json({ error: 'Only HR managers can view HR daily logs.' });
    }

    const where = { hrId: req.user.id };
    if (req.query.applicationId) {
      where.applicationId = req.query.applicationId;
    }

    const logs = await DailyLog.findAll({
      where,
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email'],
          include: [
            {
              model: StudentProfile,
              as: 'profile',
              attributes: ['university', 'registrationNumber', 'major', 'avatarUrl']
            }
          ]
        },
        {
          model: Internship,
          as: 'internship',
          attributes: ['id', 'title', 'companyName', 'department']
        },
        {
          model: User,
          as: 'feedbackAdmin',
          attributes: ['id', 'fullName', 'campusName']
        }
      ],
      order: [['logDate', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json(logs);
  } catch (error) {
    console.error('Error fetching HR daily logs:', error);
    res.status(500).json({ error: 'Server error while fetching daily logs' });
  }
};

// --- HR: CREATE DAILY LOG FOR AN ACCEPTED INTERN ---
exports.createDailyLog = async (req, res) => {
  try {
    if (req.user.role !== 'hr') {
      return res.status(403).json({ error: 'Only HR managers can record daily logs.' });
    }

    const { applicationId, logDate, tasks, hoursWorked, attendanceStatus, hrRemarks } = req.body;

    if (!applicationId || !logDate || !tasks?.trim()) {
      return res.status(400).json({ error: 'Intern selection, date, and tasks summary are required.' });
    }

    const validStatuses = ['Present', 'Remote', 'Absent'];
    const normalizedAttendance = attendanceStatus || 'Present';
    if (!validStatuses.includes(normalizedAttendance)) {
      return res.status(400).json({ error: 'Invalid attendance status.' });
    }

    const parsedHours = hoursWorked !== undefined && hoursWorked !== '' ? Number(hoursWorked) : 8;
    if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 24) {
      return res.status(400).json({ error: 'Hours worked must be between 0 and 24.' });
    }

    const application = await Application.findByPk(applicationId, {
      include: [
        { model: Internship, as: 'internship' },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName'],
          include: [{ model: StudentProfile, as: 'profile', attributes: ['university', 'registrationNumber'] }]
        }
      ]
    });

    if (!application || !application.internship) {
      return res.status(404).json({ error: 'Accepted application not found.' });
    }
    if (application.internship.hrId !== req.user.id) {
      return res.status(403).json({ error: 'You can only record daily logs for your own company interns.' });
    }
    if (application.status !== 'Accepted') {
      return res.status(400).json({ error: 'Daily logs can only be recorded after the student is Accepted.' });
    }

    const existing = await DailyLog.findOne({
      where: { applicationId, logDate }
    });
    if (existing) {
      return res.status(400).json({ error: `A daily log for ${logDate} already exists for this intern.` });
    }

    const newLog = await DailyLog.create({
      applicationId,
      studentId: application.studentId,
      internshipId: application.internshipId,
      hrId: req.user.id,
      logDate,
      tasks: tasks.trim(),
      hoursWorked: parsedHours,
      attendanceStatus: normalizedAttendance,
      hrRemarks: hrRemarks ? hrRemarks.trim() : null
    });

    // Notify Student
    await Notification.create({
      userId: application.studentId,
      title: 'New Daily Log Recorded',
      message: `${application.internship.companyName} recorded your daily internship log for ${logDate}.`,
      type: 'info',
      link: '/student/daily-logs'
    });

    // Notify Matching University Admin(s)
    const studentUni = application.student?.profile?.university?.trim();
    if (studentUni) {
      const campusAdmins = await User.findAll({
        where: {
          role: 'admin',
          [Op.and]: [
            sequelize.where(sequelize.fn('LOWER', sequelize.col('campusName')), studentUni.toLowerCase())
          ]
        },
        attributes: ['id']
      });
      for (const admin of campusAdmins) {
        await Notification.create({
          userId: admin.id,
          title: 'New Intern Daily Log',
          message: `${application.internship.companyName} logged ${logDate} for ${application.student?.fullName || 'a student'}.`,
          type: 'info',
          link: `/admin/students/${application.studentId}`
        });
      }
    }

    res.status(201).json({ message: 'Daily log recorded successfully!', log: newLog });
  } catch (error) {
    console.error('Error creating daily log:', error);
    res.status(500).json({ error: 'Server error while recording daily log' });
  }
};

// --- HR: UPDATE DAILY LOG ---
exports.updateHrDailyLog = async (req, res) => {
  try {
    if (req.user.role !== 'hr') {
      return res.status(403).json({ error: 'Only HR managers can edit daily logs.' });
    }

    const log = await DailyLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ error: 'Daily log not found.' });
    if (log.hrId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to edit this daily log.' });
    }

    const { logDate, tasks, hoursWorked, attendanceStatus, hrRemarks } = req.body;

    if (logDate && logDate !== log.logDate) {
      const duplicate = await DailyLog.findOne({
        where: {
          applicationId: log.applicationId,
          logDate,
          id: { [Op.ne]: log.id }
        }
      });
      if (duplicate) {
        return res.status(400).json({ error: `A daily log for ${logDate} already exists for this intern.` });
      }
      log.logDate = logDate;
    }

    if (tasks !== undefined) {
      if (!tasks.trim()) return res.status(400).json({ error: 'Tasks summary cannot be empty.' });
      log.tasks = tasks.trim();
    }
    if (hoursWorked !== undefined && hoursWorked !== '') {
      const parsedHours = Number(hoursWorked);
      if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 24) {
        return res.status(400).json({ error: 'Hours worked must be between 0 and 24.' });
      }
      log.hoursWorked = parsedHours;
    }
    if (attendanceStatus !== undefined) {
      if (!['Present', 'Remote', 'Absent'].includes(attendanceStatus)) {
        return res.status(400).json({ error: 'Invalid attendance status.' });
      }
      log.attendanceStatus = attendanceStatus;
    }
    if (hrRemarks !== undefined) {
      log.hrRemarks = hrRemarks ? hrRemarks.trim() : null;
    }

    await log.save();
    res.json({ message: 'Daily log updated successfully!', log });
  } catch (error) {
    console.error('Error updating daily log:', error);
    res.status(500).json({ error: 'Server error while updating daily log' });
  }
};

// --- HR: DELETE DAILY LOG ---
exports.deleteHrDailyLog = async (req, res) => {
  try {
    if (req.user.role !== 'hr') {
      return res.status(403).json({ error: 'Only HR managers can delete daily logs.' });
    }

    const log = await DailyLog.findByPk(req.params.id);
    if (!log) return res.status(404).json({ error: 'Daily log not found.' });
    if (log.hrId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this daily log.' });
    }

    await log.destroy();
    res.json({ message: 'Daily log deleted successfully.' });
  } catch (error) {
    console.error('Error deleting daily log:', error);
    res.status(500).json({ error: 'Server error while deleting daily log' });
  }
};

// --- STUDENT: GET MY DAILY LOGS ---
exports.getStudentDailyLogs = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can access their daily logs.' });
    }

    const [acceptedInternships, logs] = await Promise.all([
      Application.findAll({
        where: { studentId: req.user.id, status: 'Accepted' },
        include: [
          {
            model: Internship,
            as: 'internship',
            attributes: ['id', 'title', 'companyName', 'department', 'location', 'type']
          }
        ],
        order: [['updatedAt', 'DESC']]
      }),
      DailyLog.findAll({
        where: { studentId: req.user.id },
        include: [
          {
            model: Internship,
            as: 'internship',
            attributes: ['id', 'title', 'companyName', 'department']
          },
          {
            model: User,
            as: 'hr',
            attributes: ['id', 'fullName']
          },
          {
            model: User,
            as: 'feedbackAdmin',
            attributes: ['id', 'fullName', 'campusName']
          }
        ],
        order: [['logDate', 'DESC'], ['createdAt', 'DESC']]
      })
    ]);

    res.json({ acceptedInternships, logs });
  } catch (error) {
    console.error('Error fetching student daily logs:', error);
    res.status(500).json({ error: 'Server error while fetching daily logs' });
  }
};

// --- ADMIN: GET DAILY LOGS (SCOPED TO ADMIN'S UNIVERSITY, READ-ONLY) ---
exports.getAdminDailyLogs = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    const admin = await User.findByPk(req.user.id, { attributes: ['id', 'campusName'] });
    const campusName = (admin?.campusName || '').trim();
    if (!campusName) {
      return res.json({ campusName: null, logs: [] });
    }

    const profileWhere = {
      [Op.and]: [
        sequelize.where(sequelize.fn('LOWER', sequelize.col('student->profile.university')), campusName.toLowerCase())
      ]
    };

    const logs = await DailyLog.findAll({
      where: req.query.studentId ? { studentId: req.query.studentId } : {},
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email'],
          required: true,
          include: [
            {
              model: StudentProfile,
              as: 'profile',
              required: true,
              where: profileWhere,
              attributes: ['university', 'registrationNumber', 'major', 'avatarUrl']
            }
          ]
        },
        {
          model: Internship,
          as: 'internship',
          attributes: ['id', 'title', 'companyName', 'department']
        },
        {
          model: User,
          as: 'hr',
          attributes: ['id', 'fullName', 'email']
        },
        {
          model: User,
          as: 'feedbackAdmin',
          attributes: ['id', 'fullName', 'campusName']
        }
      ],
      order: [['logDate', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ campusName, logs });
  } catch (error) {
    console.error('Error fetching admin daily logs:', error);
    res.status(500).json({ error: 'Server error while fetching daily logs' });
  }
};

// --- ADMIN: GIVE FEEDBACK ON A DAILY LOG (ONLY FOR ADMIN'S UNIVERSITY STUDENTS) ---
exports.submitAdminFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    const { adminFeedback } = req.body;
    if (!adminFeedback || !adminFeedback.trim()) {
      return res.status(400).json({ error: 'Feedback text is required.' });
    }

    const admin = await User.findByPk(req.user.id, { attributes: ['id', 'fullName', 'campusName'] });
    const campusName = (admin?.campusName || '').trim();
    if (!campusName) {
      return res.status(400).json({ error: 'Please set your university/campus name in Admin Settings first.' });
    }

    const log = await DailyLog.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName'],
          include: [{ model: StudentProfile, as: 'profile', attributes: ['university', 'registrationNumber'] }]
        },
        {
          model: Internship,
          as: 'internship',
          attributes: ['id', 'title', 'companyName']
        }
      ]
    });

    if (!log) return res.status(404).json({ error: 'Daily log not found.' });

    const studentUni = (log.student?.profile?.university || '').trim();
    if (!studentUni || studentUni.toLowerCase() !== campusName.toLowerCase()) {
      return res.status(403).json({ error: 'You can only give feedback on daily logs for students in your university.' });
    }

    log.adminFeedback = adminFeedback.trim();
    log.adminFeedbackBy = req.user.id;
    log.adminFeedbackAt = new Date();
    await log.save();

    // Notify Student
    await Notification.create({
      userId: log.studentId,
      title: 'University Admin Feedback on Daily Log',
      message: `${campusName} admin added feedback on your ${log.logDate} daily log.`,
      type: 'success',
      link: '/student/daily-logs'
    });

    // Notify Company HR
    await Notification.create({
      userId: log.hrId,
      title: 'University Admin Feedback on Intern Log',
      message: `${campusName} admin added feedback on ${log.student?.fullName || 'an intern'}'s ${log.logDate} log.`,
      type: 'info',
      link: `/hr/daily-logs?applicationId=${log.applicationId}`
    });

    const updatedLog = await DailyLog.findByPk(log.id, {
      include: [
        { model: User, as: 'feedbackAdmin', attributes: ['id', 'fullName', 'campusName'] }
      ]
    });

    res.json({ message: 'Admin feedback saved successfully!', log: updatedLog });
  } catch (error) {
    console.error('Error submitting admin feedback:', error);
    res.status(500).json({ error: 'Server error while saving admin feedback' });
  }
};
