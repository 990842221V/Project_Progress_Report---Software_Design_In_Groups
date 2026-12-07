-- ============================================================
-- InternGo MySQL Database Schema
-- Matches Sequelize models in interngo-backend/models/ & server.js
-- Database name from interngo-backend/.env: interngo_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS interngo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE interngo_db;

-- ------------------------------------------------------------
-- 1. USERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) BINARY NOT NULL,
  fullName VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  role ENUM('student', 'hr', 'admin') NOT NULL,
  campusName VARCHAR(255) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. STUDENT PROFILES (1:1 with users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_profiles (
  id CHAR(36) BINARY NOT NULL,
  userId CHAR(36) BINARY NOT NULL,
  avatarUrl VARCHAR(255) NULL,
  phone VARCHAR(255) NULL,
  university VARCHAR(255) NULL,
  registrationNumber VARCHAR(255) NULL,
  universityApprovalStatus ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  universityApprovalNote TEXT NULL,
  approvedByAdminId CHAR(36) BINARY NULL,
  approvedAt DATETIME NULL,
  major VARCHAR(255) NULL,
  gpa VARCHAR(255) NULL,
  graduationDate VARCHAR(255) NULL,
  bio TEXT NULL,
  education JSON NULL,
  skills JSON NULL,
  experience JSON NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_student_profiles_userId (userId),
  CONSTRAINT fk_student_profiles_user
    FOREIGN KEY (userId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. COMPANY PROFILES (1:1 with HR users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_profiles (
  id CHAR(36) BINARY NOT NULL,
  hrId CHAR(36) BINARY NOT NULL,
  name VARCHAR(255) NULL,
  industry VARCHAR(255) NULL,
  founded VARCHAR(255) NULL,
  size VARCHAR(255) NULL,
  location VARCHAR(255) NULL,
  website VARCHAR(255) NULL,
  phone VARCHAR(255) NULL,
  email VARCHAR(255) NULL,
  description TEXT NULL,
  mission TEXT NULL,
  `values` JSON NULL,
  departments JSON NULL,
  benefits JSON NULL,
  logo_url VARCHAR(255) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_company_profiles_hrId (hrId),
  CONSTRAINT fk_company_profiles_hr
    FOREIGN KEY (hrId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. INTERNSHIPS (1:N from HR users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS internships (
  id CHAR(36) BINARY NOT NULL,
  hrId CHAR(36) BINARY NULL,
  title VARCHAR(255) NOT NULL,
  companyName VARCHAR(255) NOT NULL,
  department VARCHAR(255) NULL,
  location VARCHAR(255) NULL,
  type VARCHAR(255) NULL,
  salary VARCHAR(255) NULL,
  duration VARCHAR(255) NULL,
  deadline DATETIME NULL,
  description TEXT NULL,
  requirements JSON NULL,
  isActive TINYINT(1) NOT NULL DEFAULT 1,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_internships_hrId (hrId),
  KEY idx_internships_isActive (isActive),
  CONSTRAINT fk_internships_hr
    FOREIGN KEY (hrId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. APPLICATIONS (Student -> Internship)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
  id CHAR(36) BINARY NOT NULL,
  studentId CHAR(36) BINARY NULL,
  internshipId CHAR(36) BINARY NULL,
  status ENUM('Pending', 'Screening', 'Interview', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_applications_student_internship (studentId, internshipId),
  KEY idx_applications_internshipId (internshipId),
  CONSTRAINT fk_applications_student
    FOREIGN KEY (studentId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_applications_internship
    FOREIGN KEY (internshipId) REFERENCES internships (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. STUDENT DOCUMENTS (1:N from Student users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_documents (
  id CHAR(36) BINARY NOT NULL,
  studentId CHAR(36) BINARY NULL,
  name VARCHAR(255) NOT NULL,
  fileUrl VARCHAR(255) NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  reviewNotes VARCHAR(255) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_student_documents_studentId (studentId),
  KEY idx_student_documents_status (status),
  CONSTRAINT fk_student_documents_student
    FOREIGN KEY (studentId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. FEEDBACK (Student -> Internship)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS feedback (
  id CHAR(36) BINARY NOT NULL,
  studentId CHAR(36) BINARY NULL,
  internshipId CHAR(36) BINARY NULL,
  rating INT NOT NULL,
  category VARCHAR(255) NOT NULL,
  comments TEXT NOT NULL,
  response TEXT NULL,
  status ENUM('pending', 'in_progress', 'resolved') NOT NULL DEFAULT 'pending',
  tags JSON NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_feedback_studentId (studentId),
  KEY idx_feedback_internshipId (internshipId),
  CONSTRAINT chk_feedback_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_feedback_student
    FOREIGN KEY (studentId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_internship
    FOREIGN KEY (internshipId) REFERENCES internships (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 8. MESSAGES (User <-> User)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id INT NOT NULL AUTO_INCREMENT,
  senderId CHAR(36) BINARY NULL,
  receiverId CHAR(36) BINARY NULL,
  content TEXT NOT NULL,
  isRead TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_sender_receiver (senderId, receiverId),
  KEY idx_messages_receiver_read (receiverId, isRead),
  CONSTRAINT fk_messages_sender
    FOREIGN KEY (senderId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_messages_receiver
    FOREIGN KEY (receiverId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 9. USER SETTINGS (1:1 with users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_settings (
  id INT NOT NULL AUTO_INCREMENT,
  userId CHAR(36) BINARY NOT NULL,
  preferences JSON NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_settings_userId (userId),
  CONSTRAINT fk_user_settings_user
    FOREIGN KEY (userId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 10. SAVED INTERNSHIPS (Student Bookmarks)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_internships (
  id CHAR(36) BINARY NOT NULL,
  studentId CHAR(36) BINARY NOT NULL,
  internshipId CHAR(36) BINARY NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_saved_student_internship (studentId, internshipId),
  KEY idx_saved_internshipId (internshipId),
  CONSTRAINT fk_saved_student
    FOREIGN KEY (studentId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_saved_internship
    FOREIGN KEY (internshipId) REFERENCES internships (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 11. NOTIFICATIONS (1:N from users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(36) BINARY NOT NULL,
  userId CHAR(36) BINARY NOT NULL,
  title VARCHAR(255) NULL,
  message TEXT NOT NULL,
  type ENUM('info', 'success', 'alert') NOT NULL DEFAULT 'info',
  link VARCHAR(255) NULL,
  isRead TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notifications_user_read (userId, isRead),
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (userId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 12. DAILY LOGS (HR -> Accepted Intern Student, Admin Read-Only + Feedback)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS daily_logs (
  id CHAR(36) BINARY NOT NULL,
  applicationId CHAR(36) BINARY NOT NULL,
  studentId CHAR(36) BINARY NOT NULL,
  internshipId CHAR(36) BINARY NOT NULL,
  hrId CHAR(36) BINARY NOT NULL,
  logDate DATE NOT NULL,
  tasks TEXT NOT NULL,
  hoursWorked DECIMAL(4,2) NULL DEFAULT 8.00,
  attendanceStatus ENUM('Present', 'Remote', 'Absent') NOT NULL DEFAULT 'Present',
  hrRemarks TEXT NULL,
  adminFeedback TEXT NULL,
  adminFeedbackBy CHAR(36) BINARY NULL,
  adminFeedbackAt DATETIME NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_daily_logs_app_date (applicationId, logDate),
  KEY idx_daily_logs_studentId (studentId),
  KEY idx_daily_logs_hrId (hrId),
  CONSTRAINT fk_daily_logs_application
    FOREIGN KEY (applicationId) REFERENCES applications (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_daily_logs_student
    FOREIGN KEY (studentId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_daily_logs_internship
    FOREIGN KEY (internshipId) REFERENCES internships (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_daily_logs_hr
    FOREIGN KEY (hrId) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_daily_logs_feedback_admin
    FOREIGN KEY (adminFeedbackBy) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
