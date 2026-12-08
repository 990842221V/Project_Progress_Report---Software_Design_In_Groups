const CompanyProfile = require('../models/CompanyProfile');

exports.getProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ where: { hrId: req.user.id } });
    res.json(profile || {});
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.saveProfile = async (req, res) => {
  try {
    // Upsert will update if it exists, or create if it doesn't
    const [profile, created] = await CompanyProfile.upsert({
      hrId: req.user.id,
      ...req.body
    });
    res.json(profile);
  } catch (error) {
    console.error("Error saving profile:", error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    const logoUrl = `https://interngo-backend-70jc.onrender.com/uploads/${req.file.filename}`;
    res.json({ logoUrl });
  } catch (error) {
    console.error("Error uploading logo:", error);
    res.status(500).json({ error: 'Server error' });
  }
};