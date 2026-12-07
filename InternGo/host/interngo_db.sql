-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 07, 2026 at 05:50 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `interngo_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `applications`
--

CREATE TABLE `applications` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `studentId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `internshipId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `status` enum('Pending','Screening','Interview','Accepted','Rejected') DEFAULT 'Pending',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `applications`
--

INSERT INTO `applications` (`id`, `studentId`, `internshipId`, `status`, `createdAt`, `updatedAt`) VALUES
('611f79cf-7b84-4968-842d-5e373b7ddacc', '847a6418-51a5-4024-a7e8-86266ebe4c26', '7ec33542-2147-4382-a662-06ff01c6f6c5', 'Accepted', '2026-12-07 07:17:18', '2026-12-07 07:19:57');

-- --------------------------------------------------------

--
-- Table structure for table `company_profiles`
--

CREATE TABLE `company_profiles` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `hrId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `industry` varchar(255) DEFAULT NULL,
  `founded` varchar(255) DEFAULT NULL,
  `size` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `mission` text DEFAULT NULL,
  `values` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`values`)),
  `departments` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`departments`)),
  `benefits` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`benefits`)),
  `logo_url` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `company_profiles`
--

INSERT INTO `company_profiles` (`id`, `hrId`, `name`, `industry`, `founded`, `size`, `location`, `website`, `phone`, `email`, `description`, `mission`, `values`, `departments`, `benefits`, `logo_url`, `createdAt`, `updatedAt`) VALUES
('90d4e400-be4e-4b1f-b01d-e1593cc9127b', '8c12846b-aaa3-4905-90cc-e263791fd67c', 'Company 001', 'Web technology', '', '', 'Colombo', 'www.asd.lk', '902809831', 'ashdah@gmail.com', 'sample des', 'sam mission', '[\"New Value\"]', '[\"New Dept\"]', '[\"New Benefit\"]', 'http://localhost:5000/uploads/logo_1796627128304_35322171_8_1sasa11.jpg', '2026-12-07 07:06:31', '2026-12-07 07:06:31');

-- --------------------------------------------------------

--
-- Table structure for table `daily_logs`
--

CREATE TABLE `daily_logs` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `applicationId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `studentId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `internshipId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `hrId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `logDate` date NOT NULL,
  `tasks` text NOT NULL,
  `hoursWorked` decimal(4,2) DEFAULT 8.00,
  `attendanceStatus` enum('Present','Remote','Absent') NOT NULL DEFAULT 'Present',
  `hrRemarks` text DEFAULT NULL,
  `adminFeedback` text DEFAULT NULL,
  `adminFeedbackBy` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `adminFeedbackAt` datetime DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `daily_logs`
--

INSERT INTO `daily_logs` (`id`, `applicationId`, `studentId`, `internshipId`, `hrId`, `logDate`, `tasks`, `hoursWorked`, `attendanceStatus`, `hrRemarks`, `adminFeedback`, `adminFeedbackBy`, `adminFeedbackAt`, `createdAt`, `updatedAt`) VALUES
('d8b7b0f6-c9f7-4c33-882b-9b6afe2edca0', '611f79cf-7b84-4968-842d-5e373b7ddacc', '847a6418-51a5-4024-a7e8-86266ebe4c26', '7ec33542-2147-4382-a662-06ff01c6f6c5', '8c12846b-aaa3-4905-90cc-e263791fd67c', '2026-12-07', 'sample task', 9.00, 'Present', 'remarks', 'good job', 'c7cf3983-f7c6-4a78-9e7a-8335fb86e231', '2026-12-07 07:22:50', '2026-12-07 07:21:21', '2026-12-07 07:22:50');

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE `feedback` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `studentId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `internshipId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `rating` int(11) NOT NULL,
  `category` varchar(255) NOT NULL,
  `comments` text NOT NULL,
  `response` text DEFAULT NULL,
  `status` enum('pending','in_progress','resolved') DEFAULT 'pending',
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`tags`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `internships`
--

CREATE TABLE `internships` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `hrId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `companyName` varchar(255) NOT NULL,
  `department` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `salary` varchar(255) DEFAULT NULL,
  `duration` varchar(255) DEFAULT NULL,
  `deadline` datetime DEFAULT NULL,
  `description` text DEFAULT NULL,
  `requirements` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`requirements`)),
  `isActive` tinyint(1) DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `internships`
--

INSERT INTO `internships` (`id`, `hrId`, `title`, `companyName`, `department`, `location`, `type`, `salary`, `duration`, `deadline`, `description`, `requirements`, `isActive`, `createdAt`, `updatedAt`) VALUES
('7ec33542-2147-4382-a662-06ff01c6f6c5', '8c12846b-aaa3-4905-90cc-e263791fd67c', 'Web developer', 'Company 001', 'Engineering', 'Colombo', 'On-site', '100000', '2 yeas', '2026-12-23 00:00:00', 'sample description', '[\"sample requirements\"]', 1, '2026-12-07 07:13:05', '2026-12-07 07:13:05');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `senderId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `receiverId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `content` text NOT NULL,
  `isRead` tinyint(1) DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `senderId`, `receiverId`, `content`, `isRead`, `createdAt`, `updatedAt`) VALUES
(4, '847a6418-51a5-4024-a7e8-86266ebe4c26', '8c12846b-aaa3-4905-90cc-e263791fd67c', 'hello hr', 1, '2026-12-07 07:17:09', '2026-12-07 07:17:50'),
(5, '8c12846b-aaa3-4905-90cc-e263791fd67c', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'hi', 1, '2026-12-07 07:17:55', '2026-12-07 07:19:25');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `userId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `type` enum('info','success','alert') DEFAULT 'info',
  `link` varchar(255) DEFAULT NULL,
  `isRead` tinyint(1) DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `userId`, `title`, `message`, `type`, `link`, `isRead`, `createdAt`, `updatedAt`) VALUES
('00cd4e2d-2b62-410b-bc11-443556ff085b', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Application Status Updated', 'Your application for Web developer at Company 001 is now Screening.', 'info', '/student/applications', 1, '2026-12-07 07:18:33', '2026-12-07 07:19:22'),
('1b424d47-4537-4254-b03a-52d17c5ddf28', 'c7cf3983-f7c6-4a78-9e7a-8335fb86e231', 'Student Verification Pending', 'Student1 std1lastname (622518349) selected The Open University of Sri Lanka and is awaiting approval.', 'info', '/admin/students/847a6418-51a5-4024-a7e8-86266ebe4c26', 0, '2026-12-07 07:10:26', '2026-12-07 07:10:26'),
('244566ed-045f-44b1-96d0-e072fd922bd9', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Document Verified', 'Your document \"CVM4401_Activity Schedule.pdf\" was marked as verified.', 'success', '/student/documents', 1, '2026-12-07 07:15:47', '2026-12-07 07:16:36'),
('2762b678-f021-4dfc-a703-719705f0123b', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'University Admin Feedback on Daily Log', 'The Open University of Sri Lanka admin added feedback on your 2026-12-07 daily log.', 'success', '/student/daily-logs', 1, '2026-12-07 07:22:50', '2026-12-07 07:23:34'),
('3f558611-93b2-4dc4-95eb-a2f14b274d41', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'New Daily Log Recorded', 'Company 001 recorded your daily internship log for 2026-12-07.', 'info', '/student/daily-logs', 1, '2026-12-07 07:21:21', '2026-12-07 07:23:34'),
('3f60d68e-a545-4a8d-bbf2-f64009f8f7f0', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Application Status Updated', 'Your application for Web developer at Company 001 is now Interview.', 'info', '/student/applications', 1, '2026-12-07 07:19:56', '2026-12-07 07:23:34'),
('94f9d6c6-bb3e-426d-9432-fd006b2b0670', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Document Verified', 'Your document \"ILS 01 - PPT.pdf\" was marked as verified.', 'success', '/student/documents', 1, '2026-12-07 07:15:48', '2026-12-07 07:16:34'),
('c5245962-6dc2-4c95-994a-cef8d0dca126', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Application Status Updated', 'Your application for Web developer at Company 001 is now Accepted.', 'success', '/student/applications', 1, '2026-12-07 07:19:57', '2026-12-07 07:23:34'),
('c5fa4611-8b63-41b5-9052-92e282afc4ca', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Document Verified', 'Your document \"certificate.pdf\" was marked as verified.', 'success', '/student/documents', 1, '2026-12-07 07:15:37', '2026-12-07 07:16:42'),
('d325b820-e7bf-45c0-9ac8-f42e86b354bb', '8c12846b-aaa3-4905-90cc-e263791fd67c', 'New Application', 'Student1 std1lastname applied for Web developer', 'info', '/hr/applications?internshipId=7ec33542-2147-4382-a662-06ff01c6f6c5', 1, '2026-12-07 07:17:19', '2026-12-07 07:18:03'),
('e6a7ce6d-0ff2-49e6-bb11-99f29ab66507', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'University Verification Approved', 'Your university (The Open University of Sri Lanka) approved your student status. You can now apply for internships!', 'success', '/student/internship-search', 1, '2026-12-07 07:15:58', '2026-12-07 07:16:32'),
('ec0086bf-ad5a-4c00-9c42-470565054ff5', '8c12846b-aaa3-4905-90cc-e263791fd67c', 'University Admin Feedback on Intern Log', 'The Open University of Sri Lanka admin added feedback on Student1 std1lastname\'s 2026-12-07 log.', 'info', '/hr/daily-logs?applicationId=611f79cf-7b84-4968-842d-5e373b7ddacc', 1, '2026-12-07 07:22:50', '2026-12-07 07:25:10'),
('fe791d7b-16f4-4188-b412-7179d5e0fdc5', 'c7cf3983-f7c6-4a78-9e7a-8335fb86e231', 'New Intern Daily Log', 'Company 001 logged 2026-12-07 for Student1 std1lastname.', 'info', '/admin/students/847a6418-51a5-4024-a7e8-86266ebe4c26', 0, '2026-12-07 07:21:21', '2026-12-07 07:21:21');

-- --------------------------------------------------------

--
-- Table structure for table `saved_internships`
--

CREATE TABLE `saved_internships` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `studentId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `internshipId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_documents`
--

CREATE TABLE `student_documents` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `studentId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `fileUrl` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `verified` tinyint(1) DEFAULT 0,
  `status` enum('pending','verified','rejected') DEFAULT 'pending',
  `reviewNotes` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `student_documents`
--

INSERT INTO `student_documents` (`id`, `studentId`, `name`, `fileUrl`, `createdAt`, `updatedAt`, `verified`, `status`, `reviewNotes`) VALUES
('295eafbc-371a-492c-9210-a9dc30fb54ae', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Academic Transcript___ILS 01 - PPT.pdf', 'http://localhost:5000/uploads/1796627680906.pdf', '2026-12-07 07:14:41', '2026-12-07 07:15:48', 1, 'verified', ''),
('57da7c61-e35b-4a5c-b086-315b44d5760a', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Cover Letter___certificate.pdf', 'http://localhost:5000/uploads/1796627688368.pdf', '2026-12-07 07:14:48', '2026-12-07 07:15:37', 1, 'verified', ''),
('61cd55c7-3404-4f73-a4e2-b99806f0d057', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'Curriculum Vitae___CVM4401_Activity Schedule.pdf', 'http://localhost:5000/uploads/1796627673920.pdf', '2026-12-07 07:14:33', '2026-12-07 07:15:47', 1, 'verified', '');

-- --------------------------------------------------------

--
-- Table structure for table `student_profiles`
--

CREATE TABLE `student_profiles` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `userId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `avatarUrl` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `university` varchar(255) DEFAULT NULL,
  `major` varchar(255) DEFAULT NULL,
  `gpa` varchar(255) DEFAULT NULL,
  `graduationDate` varchar(255) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `education` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`education`)),
  `skills` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`skills`)),
  `experience` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`experience`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `registrationNumber` varchar(255) DEFAULT NULL,
  `universityApprovalStatus` enum('pending','approved','rejected') DEFAULT 'pending',
  `universityApprovalNote` text DEFAULT NULL,
  `approvedByAdminId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `approvedAt` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `student_profiles`
--

INSERT INTO `student_profiles` (`id`, `userId`, `avatarUrl`, `phone`, `university`, `major`, `gpa`, `graduationDate`, `bio`, `education`, `skills`, `experience`, `createdAt`, `updatedAt`, `registrationNumber`, `universityApprovalStatus`, `universityApprovalNote`, `approvedByAdminId`, `approvedAt`) VALUES
('4e4a6d0d-d3c2-4930-9737-81b152f589c6', '847a6418-51a5-4024-a7e8-86266ebe4c26', 'http://localhost:5000/uploads/1796627279532.jpg', '111111111111', 'The Open University of Sri Lanka', 'sadd', '3.3', '2026', 'sample bio1', '[{\"institution\":\"\",\"degree\":\"\",\"period\":\"\",\"details\":\"\"}]', '[{\"name\":\"java\",\"level\":79},{\"name\":\"New Skill\",\"level\":50}]', '[{\"title\":\"\",\"company\":\"\",\"period\":\"\",\"description\":\"\"},{\"title\":\"\",\"company\":\"\",\"period\":\"\",\"description\":\"\"}]', '2026-12-07 07:07:59', '2026-12-07 07:15:58', '622518349', 'approved', NULL, 'c7cf3983-f7c6-4a78-9e7a-8335fb86e231', '2026-12-07 07:15:58');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `fullName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `role` enum('student','hr','admin') NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `campusName` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `fullName`, `email`, `passwordHash`, `role`, `createdAt`, `updatedAt`, `campusName`) VALUES
('847a6418-51a5-4024-a7e8-86266ebe4c26', 'Student1 std1lastname', 'student1@university.edu', '$2b$10$lRS3rdZTYzWp3B66zL6lQOrK6nBXSmcafWxq3XjX8bJn8wT7xCexy', 'student', '2026-12-07 07:07:12', '2026-12-07 07:10:26', NULL),
('8c12846b-aaa3-4905-90cc-e263791fd67c', 'HR1', 'hr1@company.com', '$2b$10$7t4QIsf3zdjkHHwCByn//.8PSJvA0UnfkMZrTR1UgLTzKF4vF0PUK', 'hr', '2026-12-07 07:03:36', '2026-12-07 07:03:36', NULL),
('c7cf3983-f7c6-4a78-9e7a-8335fb86e231', 'admin1', 'admin1@system.com', '$2b$10$TYmMO39xVXG.OhoD/WhP.e98hqm5kvxL3TVM3PvQ.dc83Jrk4YTSa', 'admin', '2026-12-07 07:03:12', '2026-12-07 07:04:29', 'The Open University of Sri Lanka');

-- --------------------------------------------------------

--
-- Table structure for table `user_settings`
--

CREATE TABLE `user_settings` (
  `id` int(11) NOT NULL,
  `userId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `preferences` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`preferences`)),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_settings`
--

INSERT INTO `user_settings` (`id`, `userId`, `preferences`, `createdAt`, `updatedAt`) VALUES
(3, 'c7cf3983-f7c6-4a78-9e7a-8335fb86e231', '{\"campusName\":\"The Open University of Sri Lanka\"}', '2026-12-07 07:04:29', '2026-12-07 07:04:29');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_applications_student_internship` (`studentId`,`internshipId`),
  ADD KEY `idx_applications_internshipId` (`internshipId`);

--
-- Indexes for table `company_profiles`
--
ALTER TABLE `company_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_company_profiles_hrId` (`hrId`);

--
-- Indexes for table `daily_logs`
--
ALTER TABLE `daily_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `daily_logs_application_id_log_date` (`applicationId`,`logDate`),
  ADD KEY `studentId` (`studentId`),
  ADD KEY `internshipId` (`internshipId`),
  ADD KEY `hrId` (`hrId`),
  ADD KEY `adminFeedbackBy` (`adminFeedbackBy`);

--
-- Indexes for table `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_feedback_studentId` (`studentId`),
  ADD KEY `idx_feedback_internshipId` (`internshipId`);

--
-- Indexes for table `internships`
--
ALTER TABLE `internships`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_internships_hrId` (`hrId`),
  ADD KEY `idx_internships_isActive` (`isActive`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_messages_sender_receiver` (`senderId`,`receiverId`),
  ADD KEY `idx_messages_receiver_read` (`receiverId`,`isRead`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notifications_user_read` (`userId`,`isRead`);

--
-- Indexes for table `saved_internships`
--
ALTER TABLE `saved_internships`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_saved_student_internship` (`studentId`,`internshipId`),
  ADD KEY `idx_saved_internshipId` (`internshipId`);

--
-- Indexes for table `student_documents`
--
ALTER TABLE `student_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_student_documents_studentId` (`studentId`);

--
-- Indexes for table `student_profiles`
--
ALTER TABLE `student_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_student_profiles_userId` (`userId`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `email_2` (`email`),
  ADD UNIQUE KEY `email_3` (`email`),
  ADD UNIQUE KEY `email_4` (`email`),
  ADD UNIQUE KEY `email_5` (`email`),
  ADD UNIQUE KEY `email_6` (`email`),
  ADD UNIQUE KEY `email_7` (`email`),
  ADD UNIQUE KEY `email_8` (`email`),
  ADD UNIQUE KEY `email_9` (`email`),
  ADD UNIQUE KEY `email_10` (`email`),
  ADD UNIQUE KEY `email_11` (`email`);

--
-- Indexes for table `user_settings`
--
ALTER TABLE `user_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_settings_userId` (`userId`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `user_settings`
--
ALTER TABLE `user_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `applications_ibfk_21` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `applications_ibfk_22` FOREIGN KEY (`internshipId`) REFERENCES `internships` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `company_profiles`
--
ALTER TABLE `company_profiles`
  ADD CONSTRAINT `company_profiles_ibfk_1` FOREIGN KEY (`hrId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `daily_logs`
--
ALTER TABLE `daily_logs`
  ADD CONSTRAINT `daily_logs_ibfk_11` FOREIGN KEY (`applicationId`) REFERENCES `applications` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `daily_logs_ibfk_12` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `daily_logs_ibfk_13` FOREIGN KEY (`internshipId`) REFERENCES `internships` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `daily_logs_ibfk_14` FOREIGN KEY (`hrId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `daily_logs_ibfk_15` FOREIGN KEY (`adminFeedbackBy`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `feedback`
--
ALTER TABLE `feedback`
  ADD CONSTRAINT `feedback_ibfk_21` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `feedback_ibfk_22` FOREIGN KEY (`internshipId`) REFERENCES `internships` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `internships`
--
ALTER TABLE `internships`
  ADD CONSTRAINT `internships_ibfk_1` FOREIGN KEY (`hrId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`senderId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiverId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `saved_internships`
--
ALTER TABLE `saved_internships`
  ADD CONSTRAINT `saved_internships_ibfk_15` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `saved_internships_ibfk_16` FOREIGN KEY (`internshipId`) REFERENCES `internships` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `student_documents`
--
ALTER TABLE `student_documents`
  ADD CONSTRAINT `student_documents_ibfk_1` FOREIGN KEY (`studentId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `student_profiles`
--
ALTER TABLE `student_profiles`
  ADD CONSTRAINT `student_profiles_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `user_settings`
--
ALTER TABLE `user_settings`
  ADD CONSTRAINT `user_settings_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
