const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./config/database');

// 1. Import Models
const User = require('./models/User');
const Internship = require('./models/Internship');
const Application = require('./models/Application');
const StudentProfile = require('./models/StudentProfile');
const StudentDocument = require('./models/StudentDocument');
const Feedback = require('./models/Feedback');
const Message = require('./models/Message');
const CompanyProfile = require('./models/CompanyProfile');
const UserSettings = require('./models/UserSettings');
const SavedInternship = require('./models/SavedInternship');
const Notification = require('./models/Notification');
const DailyLog = require('./models/DailyLog');

// 2. Import Routes
const authRoutes = require('./routes/authRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const profileRoutes = require('./routes/profileRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const messageRoutes = require('./routes/messageRoutes');
const hrRoutes = require('./routes/hrRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dailyLogRoutes = require('./routes/dailyLogRoutes');

// 3. Define Database Relationships (Foreign Keys)
User.hasMany(Internship, { foreignKey: 'hrId', as: 'postedInternships' });
Internship.belongsTo(User, { foreignKey: 'hrId', as: 'hrUser' });

User.hasMany(Application, { foreignKey: 'studentId', as: 'applications' });
Application.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

Internship.hasMany(Application, { foreignKey: 'internshipId', as: 'applications' });
Application.belongsTo(Internship, { foreignKey: 'internshipId', as: 'internship' });

User.hasOne(StudentProfile, { foreignKey: 'userId', as: 'profile' });
StudentProfile.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Feedback, { foreignKey: 'studentId', as: 'feedbacks' });
Feedback.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

Internship.hasMany(Feedback, { foreignKey: 'internshipId', as: 'feedbacks', onDelete: 'CASCADE' });
Feedback.belongsTo(Internship, { foreignKey: 'internshipId', as: 'internship' });

User.hasMany(StudentDocument, { foreignKey: 'studentId', as: 'documents' });
StudentDocument.belongsTo(User, { foreignKey: 'studentId' });

User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

User.hasOne(CompanyProfile, { foreignKey: 'hrId', as: 'companyProfile' });
CompanyProfile.belongsTo(User, { foreignKey: 'hrId' });

User.hasOne(UserSettings, { foreignKey: 'userId', as: 'settings' });
UserSettings.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(SavedInternship, { foreignKey: 'studentId', as: 'savedInternships', onDelete: 'CASCADE' });
SavedInternship.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

Internship.hasMany(SavedInternship, { foreignKey: 'internshipId', as: 'savedBy', onDelete: 'CASCADE' });
SavedInternship.belongsTo(Internship, { foreignKey: 'internshipId', as: 'internship' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Application.hasMany(DailyLog, { foreignKey: 'applicationId', as: 'dailyLogs', onDelete: 'CASCADE' });
DailyLog.belongsTo(Application, { foreignKey: 'applicationId', as: 'application' });

User.hasMany(DailyLog, { foreignKey: 'studentId', as: 'studentDailyLogs' });
DailyLog.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

User.hasMany(DailyLog, { foreignKey: 'hrId', as: 'hrDailyLogs' });
DailyLog.belongsTo(User, { foreignKey: 'hrId', as: 'hr' });

Internship.hasMany(DailyLog, { foreignKey: 'internshipId', as: 'dailyLogs', onDelete: 'CASCADE' });
DailyLog.belongsTo(Internship, { foreignKey: 'internshipId', as: 'internship' });

User.hasMany(DailyLog, { foreignKey: 'adminFeedbackBy', as: 'reviewedDailyLogs' });
DailyLog.belongsTo(User, { foreignKey: 'adminFeedbackBy', as: 'feedbackAdmin' });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Register Routes
app.use('/api/auth', authRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/daily-logs', dailyLogRoutes);

app.get('/', (req, res) => {
  res.send('InternGo API is running successfully!');
});

const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log('✅ MySQL Database Connected Successfully!');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('✅ Database Tables Synced with Relationships!');
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Unable to connect to the database:', error);
  });
