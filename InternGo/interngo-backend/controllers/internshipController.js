const { fn, col } = require('sequelize');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const SavedInternship = require('../models/SavedInternship');
const DailyLog = require('../models/DailyLog');

// --- POST A NEW INTERNSHIP (HR ONLY) ---
exports.createInternship = async (req, res) => {
  try {
    if (req.user.role !== 'hr' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Only HR can post internships.' });
    }

    const { title, companyName, department, location, type, salary, duration, deadline, description, requirements, isActive } = req.body;

    const newInternship = await Internship.create({
      title,
      companyName,
      department,
      location,
      type,
      salary,
      duration,
      deadline: deadline || null,
      description,
      requirements: Array.isArray(requirements) ? requirements : [],
      isActive: isActive !== undefined ? isActive : true,
      hrId: req.user.id
    });

    res.status(201).json({ message: 'Internship posted successfully!', internship: newInternship });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while posting internship' });
  }
};

// --- GET ALL INTERNSHIPS (WITH APPLICATION COUNTS) ---
exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.findAll({
      order: [['createdAt', 'DESC']]
    });

    const appCounts = await Application.findAll({
      attributes: ['internshipId', [fn('COUNT', col('id')), 'count']],
      group: ['internshipId']
    });

    const countMap = {};
    appCounts.forEach(row => {
      countMap[row.internshipId] = Number(row.get('count')) || 0;
    });

    const enriched = internships.map(item => ({
      ...item.toJSON(),
      applicationsCount: countMap[item.id] || 0
    }));

    res.json(enriched);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching internships' });
  }
};

// --- GET SINGLE INTERNSHIP BY ID ---
exports.getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findByPk(req.params.id);
    if (!internship) return res.status(404).json({ error: 'Job not found' });
    res.json(internship);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching internship details' });
  }
};

// --- UPDATE AN INTERNSHIP (HR / ADMIN) ---
exports.updateInternship = async (req, res) => {
  try {
    const { id } = req.params;
    const whereClause = req.user.role === 'admin' ? { id } : { id, hrId: req.user.id };
    const internship = await Internship.findOne({ where: whereClause });

    if (!internship) {
      return res.status(404).json({ error: 'Internship not found or unauthorized' });
    }

    const { title, companyName, department, location, type, salary, duration, deadline, description, requirements, isActive } = req.body;

    await internship.update({
      ...(title !== undefined && { title }),
      ...(companyName !== undefined && { companyName }),
      ...(department !== undefined && { department }),
      ...(location !== undefined && { location }),
      ...(type !== undefined && { type }),
      ...(salary !== undefined && { salary }),
      ...(duration !== undefined && { duration }),
      ...(deadline !== undefined && { deadline: deadline || null }),
      ...(description !== undefined && { description }),
      ...(requirements !== undefined && { requirements }),
      ...(isActive !== undefined && { isActive })
    });

    res.json({ message: 'Internship updated successfully', internship });
  } catch (error) {
    console.error('Update Error:', error);
    res.status(500).json({ error: 'Server error while updating internship' });
  }
};

// --- DELETE AN INTERNSHIP ---
exports.deleteInternship = async (req, res) => {
  try {
    const { id } = req.params;
    const whereClause = req.user.role === 'admin' ? { id } : { id, hrId: req.user.id };

    const internship = await Internship.findOne({ where: whereClause });
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found or unauthorized' });
    }

    await DailyLog.destroy({ where: { internshipId: id } });
    await Application.destroy({ where: { internshipId: id } });
    await SavedInternship.destroy({ where: { internshipId: id } });
    await internship.destroy();

    res.json({ message: 'Internship deleted successfully' });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ error: 'Server error while deleting internship' });
  }
};

// --- STUDENT: GET SAVED INTERNSHIPS ---
exports.getSavedInternships = async (req, res) => {
  try {
    const saved = await SavedInternship.findAll({
      where: { studentId: req.user.id },
      include: [{ model: Internship, as: 'internship' }],
      order: [['createdAt', 'DESC']]
    });
    res.json(saved.filter(s => s.internship));
  } catch (error) {
    console.error('Error fetching saved internships:', error);
    res.status(500).json({ error: 'Server error while fetching saved internships' });
  }
};

// --- STUDENT: TOGGLE SAVE INTERNSHIP ---
exports.toggleSaveInternship = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can save internships' });
    }

    const { id } = req.params;
    const internship = await Internship.findByPk(id);
    if (!internship) return res.status(404).json({ error: 'Internship not found' });

    const existing = await SavedInternship.findOne({
      where: { studentId: req.user.id, internshipId: id }
    });

    if (existing) {
      await existing.destroy();
      return res.json({ saved: false, message: 'Removed from saved internships' });
    }

    await SavedInternship.create({ studentId: req.user.id, internshipId: id });
    res.status(201).json({ saved: true, message: 'Internship saved' });
  } catch (error) {
    console.error('Error toggling saved internship:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
