const Feedback = require('../models/Feedback');
const Internship = require('../models/Internship');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');

// --- STUDENT: SUBMIT FEEDBACK ---
exports.submitFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ error: 'Only students can submit feedback' });

    const { internshipId, rating, category, comments, tags } = req.body;
    const internship = await Internship.findByPk(internshipId);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const newFeedback = await Feedback.create({
      studentId: req.user.id,
      internshipId,
      rating,
      category,
      comments,
      tags
    });

    if (internship.hrId) {
      const student = await User.findByPk(req.user.id, { attributes: ['fullName'] });
      await Notification.create({
        userId: internship.hrId,
        title: 'New Student Feedback',
        message: `${student?.fullName || 'A student'} left ${rating}-star feedback for ${internship.title}.`,
        type: 'info',
        link: '/hr/feedback'
      });
    }

    res.status(201).json(newFeedback);
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- STUDENT: GET MY FEEDBACK HISTORY ---
exports.getStudentFeedback = async (req, res) => {
  try {
    const history = await Feedback.findAll({
      where: { studentId: req.user.id },
      include: [
        { model: Internship, as: 'internship', attributes: ['title', 'companyName'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(history);
  } catch (error) {
    console.error('Error fetching student feedback:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- HR: GET FEEDBACK FOR MY JOBS ---
exports.getHrFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const whereInternship = req.user.role === 'admin' ? {} : { hrId: req.user.id };
    const internships = await Internship.findAll({
      where: whereInternship,
      attributes: ['id']
    });
    const internshipIds = internships.map(i => i.id);
    if (internshipIds.length === 0) return res.json([]);

    const feedbacks = await Feedback.findAll({
      where: { internshipId: internshipIds },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'email'],
          include: [{ model: StudentProfile, as: 'profile', attributes: ['avatarUrl'] }]
        },
        { model: Internship, as: 'internship', attributes: ['title', 'department', 'companyName'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(feedbacks);
  } catch (error) {
    console.error('Error fetching HR feedback:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- HR: RESPOND TO FEEDBACK ---
exports.respondToFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    const { response, status } = req.body;

    const feedback = await Feedback.findByPk(id, {
      include: [{ model: Internship, as: 'internship' }]
    });
    if (!feedback) return res.status(404).json({ error: 'Feedback not found' });

    if (req.user.role === 'hr' && feedback.internship?.hrId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    feedback.response = response;
    feedback.status = status || 'resolved';
    await feedback.save();

    await Notification.create({
      userId: feedback.studentId,
      title: 'Feedback Response Received',
      message: `HR responded to your feedback for ${feedback.internship?.title || 'an internship'}.`,
      type: 'success',
      link: '/student/feedback'
    });

    res.json({ message: 'Response sent successfully', feedback });
  } catch (error) {
    console.error('Error responding to feedback:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- HR: QUICK UPDATE STATUS ---
exports.updateFeedbackStatus = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    const { status } = req.body;

    const feedback = await Feedback.findByPk(id, {
      include: [{ model: Internship, as: 'internship' }]
    });
    if (!feedback) return res.status(404).json({ error: 'Feedback not found' });

    if (req.user.role === 'hr' && feedback.internship?.hrId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    feedback.status = status;
    await feedback.save();

    res.json({ message: 'Status updated successfully', feedback });
  } catch (error) {
    console.error('Error updating feedback status:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
