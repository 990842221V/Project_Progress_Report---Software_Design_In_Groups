const { Op } = require('sequelize');
const Message = require('../models/Message');
const User = require('../models/User');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');

// --- GET CHAT CONTACTS ---
exports.getContacts = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const contactMap = new Map();

    if (role === 'student') {
      const applications = await Application.findAll({
        where: { studentId: userId },
        include: [{
          model: Internship,
          as: 'internship',
          include: [{
            model: User,
            as: 'hrUser',
            attributes: ['id', 'fullName'],
            include: [{ model: CompanyProfile, as: 'companyProfile', attributes: ['name', 'logo_url'] }]
          }]
        }]
      });

      applications.forEach(app => {
        const hr = app.internship?.hrUser;
        if (hr && !contactMap.has(hr.id)) {
          contactMap.set(hr.id, {
            id: hr.id,
            name: app.internship.companyName || hr.companyProfile?.name || hr.fullName,
            role: 'Recruiter',
            avatar: hr.companyProfile?.logo_url || null
          });
        }
      });
    } else if (role === 'hr') {
      const internships = await Internship.findAll({
        where: { hrId: userId },
        attributes: ['id']
      });
      const internshipIds = internships.map(i => i.id);

      if (internshipIds.length > 0) {
        const applications = await Application.findAll({
          where: { internshipId: internshipIds },
          include: [
            {
              model: User,
              as: 'student',
              attributes: ['id', 'fullName', 'email'],
              include: [{ model: StudentProfile, as: 'profile', attributes: ['avatarUrl'] }]
            },
            { model: Internship, as: 'internship', attributes: ['title'] }
          ]
        });

        applications.forEach(app => {
          const student = app.student;
          if (student && !contactMap.has(student.id)) {
            contactMap.set(student.id, {
              id: student.id,
              name: student.fullName || student.email,
              role: `Applicant: ${app.internship?.title || 'Internship'}`,
              avatar: student.profile?.avatarUrl || null
            });
          }
        });
      }
    }

    const existingMessages = await Message.findAll({
      where: { [Op.or]: [{ senderId: userId }, { receiverId: userId }] },
      order: [['createdAt', 'DESC']]
    });

    const otherUserIds = new Set();
    existingMessages.forEach(m => {
      const otherId = m.senderId === userId ? m.receiverId : m.senderId;
      if (otherId && !contactMap.has(otherId)) otherUserIds.add(otherId);
    });

    if (otherUserIds.size > 0) {
      const extraUsers = await User.findAll({
        where: { id: Array.from(otherUserIds) },
        attributes: ['id', 'fullName', 'email', 'role'],
        include: [
          { model: StudentProfile, as: 'profile', attributes: ['avatarUrl'] },
          { model: CompanyProfile, as: 'companyProfile', attributes: ['name', 'logo_url'] }
        ]
      });

      extraUsers.forEach(u => {
        contactMap.set(u.id, {
          id: u.id,
          name: u.role === 'hr' ? (u.companyProfile?.name || u.fullName) : (u.fullName || u.email),
          role: u.role === 'hr' ? 'Recruiter' : 'Student',
          avatar: u.role === 'hr' ? (u.companyProfile?.logo_url || null) : (u.profile?.avatarUrl || null)
        });
      });
    }

    const contacts = Array.from(contactMap.values()).map(contact => {
      const thread = existingMessages.filter(
        m => (m.senderId === contact.id && m.receiverId === userId) || (m.senderId === userId && m.receiverId === contact.id)
      );
      const lastMsg = thread[0];
      const unreadCount = thread.filter(m => m.senderId === contact.id && m.receiverId === userId && !m.isRead).length;
      return {
        ...contact,
        lastMessage: lastMsg ? lastMsg.content : null,
        lastMessageAt: lastMsg ? lastMsg.createdAt : null,
        unreadCount
      };
    });

    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Server error while fetching contacts' });
  }
};

// --- GET SINGLE CONTACT SUMMARY ---
exports.getContactInfo = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'fullName', 'email', 'role'],
      include: [
        { model: StudentProfile, as: 'profile', attributes: ['avatarUrl'] },
        { model: CompanyProfile, as: 'companyProfile', attributes: ['name', 'logo_url'] }
      ]
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      id: user.id,
      name: user.role === 'hr' ? (user.companyProfile?.name || user.fullName) : (user.fullName || user.email),
      role: user.role === 'hr' ? 'Recruiter' : 'Student',
      avatar: user.role === 'hr' ? (user.companyProfile?.logo_url || null) : (user.profile?.avatarUrl || null)
    });
  } catch (error) {
    console.error('Error fetching contact info:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- GET UNREAD / RECENT INCOMING MESSAGES FOR NAVBAR ---
exports.getUnreadSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const recent = await Message.findAll({
      where: { receiverId: userId },
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'fullName', 'role'],
        include: [
          { model: StudentProfile, as: 'profile', attributes: ['avatarUrl'] },
          { model: CompanyProfile, as: 'companyProfile', attributes: ['name', 'logo_url'] }
        ]
      }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    const unreadCount = await Message.count({
      where: { receiverId: userId, isRead: false }
    });

    const formatted = recent.map(m => ({
      id: m.id,
      sender_id: m.senderId,
      content: m.content,
      is_read: m.isRead,
      created_at: m.createdAt,
      sender: {
        full_name: m.sender?.role === 'hr'
          ? (m.sender.companyProfile?.name || m.sender.fullName)
          : (m.sender?.fullName || 'User'),
        avatar_url: m.sender?.role === 'hr'
          ? (m.sender.companyProfile?.logo_url || null)
          : (m.sender?.profile?.avatarUrl || null)
      }
    }));

    res.json({ unreadCount, messages: formatted });
  } catch (error) {
    console.error('Error fetching unread summary:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// --- GET MESSAGES WITH A SPECIFIC USER ---
exports.getMessages = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { otherUserId } = req.params;

    await Message.update(
      { isRead: true },
      { where: { senderId: otherUserId, receiverId: currentUserId, isRead: false } }
    );

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { senderId: currentUserId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: currentUserId }
        ]
      },
      order: [['createdAt', 'ASC']]
    });

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Server error while fetching messages' });
  }
};

// --- SEND A MESSAGE ---
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !content) {
      return res.status(400).json({ error: 'Receiver ID and content are required' });
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      content
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Server error while sending message' });
  }
};
