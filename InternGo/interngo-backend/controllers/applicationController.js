const StudentProfile = require('../models/StudentProfile');
const StudentDocument = require('../models/StudentDocument');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const User = require('../models/User');
const Notification = require('../models/Notification');

// --- APPLY FOR A JOB ---
exports.applyForInternship = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can apply.' });
    }

    const profile = await StudentProfile.findOne({ where: { userId: req.user.id } });
    if (!profile || !profile.university?.trim() || !profile.registrationNumber?.trim()) {
      return res.status(403).json({
        error: 'Please select your university and add your registration number in your profile before applying.'
      });
    }
    if (profile.universityApprovalStatus === 'rejected') {
      return res.status(403).json({
        error: `Your university approval was rejected${profile.universityApprovalNote ? `: ${profile.universityApprovalNote}` : '. Please update your profile and contact your university admin.'}`
      });
    }
    if (profile.universityApprovalStatus !== 'approved') {
      return res.status(403).json({
        error: 'Your university admin must approve you as a university student before you can apply for internships.'
      });
    }

    const { internshipId } = req.body;
    const internship = await Internship.findByPk(internshipId);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found.' });
    }
    if (internship.isActive === false) {
      return res.status(400).json({ error: 'This internship is no longer accepting applications.' });
    }

    const existingApp = await Application.findOne({
      where: { studentId: req.user.id, internshipId }
    });

    if (existingApp) {
      return res.status(400).json({ error: 'You have already applied for this role.' });
    }

    const newApp = await Application.create({
      studentId: req.user.id,
      internshipId,
      status: 'Pending'
    });

    if (internship.hrId) {
      const student = await User.findByPk(req.user.id, { attributes: ['fullName'] });
      await Notification.create({
        userId: internship.hrId,
        title: 'New Application',
        message: `${student?.fullName || 'A student'} applied for ${internship.title}`,
        type: 'info',
        link: `/hr/applications?internshipId=${internship.id}`
      });
    }

    res.status(201).json({ message: 'Applied successfully!', application: newApp });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while applying' });
  }
};

// --- CHECK IF ALREADY APPLIED ---
exports.checkApplication = async (req, res) => {
  try {
    const { internshipId } = req.params;
    const app = await Application.findOne({
      where: { studentId: req.user.id, internshipId }
    });
    res.json({ hasApplied: !!app, application: app || null });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// --- GET STUDENT'S APPLICATIONS ---
exports.getStudentApplications = async (req, res) => {
  try {
    const apps = await Application.findAll({
      where: { studentId: req.user.id },
      include: [{
        model: Internship,
        as: 'internship',
        attributes: ['id', 'title', 'companyName', 'location', 'type', 'department', 'salary', 'duration', 'deadline', 'hrId']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(apps);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- WITHDRAW APPLICATION (STUDENT ONLY, PENDING) ---
exports.withdrawApplication = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can withdraw applications.' });
    }
    const app = await Application.findOne({
      where: { id: req.params.id, studentId: req.user.id }
    });
    if (!app) {
      return res.status(404).json({ error: 'Application not found.' });
    }
    if (app.status !== 'Pending') {
      return res.status(400).json({ error: 'Only pending applications can be withdrawn.' });
    }
    await app.destroy();
    res.json({ message: 'Application withdrawn successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while withdrawing application' });
  }
};

// --- GET HR'S APPLICATIONS ---
exports.getHrApplications = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const whereInternship = req.user.role === 'admin' ? {} : { hrId: req.user.id };
    const internships = await Internship.findAll({
      where: whereInternship,
      attributes: ['id']
    });
    const internshipIds = internships.map(i => i.id);

    if (internshipIds.length === 0) {
      return res.json([]);
    }

    const apps = await Application.findAll({
      where: { internshipId: internshipIds },
      include: [
        { model: Internship, as: 'internship', attributes: ['id', 'title', 'companyName', 'department', 'location', 'type', 'deadline'] },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email'],
          include: [
            { model: StudentProfile, as: 'profile' },
            { model: StudentDocument, as: 'documents' }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(apps);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching applications' });
  }
};

// --- UPDATE APPLICATION STATUS (HR ONLY) ---
exports.updateApplicationStatus = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const { id } = req.params;
    const { status } = req.body;

    const application = await Application.findByPk(id, {
      include: [{ model: Internship, as: 'internship' }]
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (req.user.role === 'hr' && application.internship?.hrId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to update this application' });
    }

    application.status = status;
    await application.save();

    const notifType = status === 'Accepted' ? 'success' : status === 'Rejected' ? 'alert' : 'info';
    await Notification.create({
      userId: application.studentId,
      title: 'Application Status Updated',
      message: `Your application for ${application.internship?.title || 'Internship'} at ${application.internship?.companyName || 'Company'} is now ${status}.`,
      type: notifType,
      link: '/student/applications'
    });

    res.json({ message: 'Status updated successfully', application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating status' });
  }
};
