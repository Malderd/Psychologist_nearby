ALTER DATABASE CHARACTER SET utf8mb4;


CREATE TABLE `ContactRequests` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
    `Contact` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
    `NormalizedContact` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
    `Service` varchar(100) CHARACTER SET utf8mb4 NULL,
    `Message` varchar(1000) CHARACTER SET utf8mb4 NOT NULL,
    `Status` varchar(30) CHARACTER SET utf8mb4 NOT NULL DEFAULT 'New',
    `DuplicateOfId` int NULL,
    `TimeCreated` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `PK_ContactRequests` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_ContactRequests_Duplicate` FOREIGN KEY (`DuplicateOfId`) REFERENCES `ContactRequests` (`Id`) ON DELETE SET NULL
) CHARACTER SET=utf8mb4;


CREATE TABLE `Roles` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK_Roles` PRIMARY KEY (`Id`)
) CHARACTER SET=utf8mb4;


CREATE TABLE `Tests` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Title` varchar(200) CHARACTER SET utf8mb4 NOT NULL,
    `Description` longtext CHARACTER SET utf8mb4 NULL,
    `IsPublished` tinyint(1) NOT NULL,
    `TimeCreated` datetime(6) NOT NULL,
    CONSTRAINT `PK_Tests` PRIMARY KEY (`Id`)
) CHARACTER SET=utf8mb4;


CREATE TABLE `Users` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Email` varchar(256) CHARACTER SET utf8mb4 NOT NULL,
    `PasswordHash` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
    `Name` varchar(150) CHARACTER SET utf8mb4 NULL,
    `Surname` varchar(150) CHARACTER SET utf8mb4 NULL,
    `PhoneEncrypted` text CHARACTER SET utf8mb4 NULL,
    `RoleId` int NOT NULL,
    `ClientStatus` varchar(30) CHARACTER SET utf8mb4 NOT NULL DEFAULT 'Registered',
    `IsEmailConfirmed` tinyint(1) NOT NULL,
    `EmailConfirmationCode` varchar(6) CHARACTER SET utf8mb4 NULL,
    `CodeExpiryTime` datetime(6) NULL,
    `PasswordResetCode` varchar(6) CHARACTER SET utf8mb4 NULL,
    `PasswordResetExpiryTime` datetime(6) NULL,
    `TimeCreated` datetime(6) NOT NULL,
    CONSTRAINT `PK_Users` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_Users_Roles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `Roles` (`Id`) ON DELETE RESTRICT
) CHARACTER SET=utf8mb4;


CREATE TABLE `TestAnswers` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `TestId` int NOT NULL,
    `AnswerText` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
    `Score` int NOT NULL,
    CONSTRAINT `PK_TestAnswers` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_TestAnswers_Tests_TestId` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;


CREATE TABLE `TestInterpretations` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `TestId` int NOT NULL,
    `MinScore` int NOT NULL,
    `MaxScore` int NOT NULL,
    `StatusText` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
    `RecommendationText` longtext CHARACTER SET utf8mb4 NULL,
    CONSTRAINT `PK_TestInterpretations` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_TestInterpretations_Tests_TestId` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;


CREATE TABLE `TestQuestions` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `TestId` int NOT NULL,
    `QuestionText` longtext CHARACTER SET utf8mb4 NOT NULL,
    `SortOrder` int NOT NULL,
    CONSTRAINT `PK_TestQuestions` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_TestQuestions_Tests_TestId` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;


CREATE TABLE `Appointments` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `PsychologistId` int NOT NULL,
    `AppointmentDate` datetime(6) NOT NULL,
    `Status` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
    `IsTrial` tinyint(1) NOT NULL DEFAULT FALSE,
    `TimeCreated` datetime(6) NOT NULL,
    `ActiveAppointmentDate` datetime AS (CASE WHEN `Status` = 'Confirmed' THEN `AppointmentDate` ELSE NULL END) STORED NULL,
    CONSTRAINT `PK_Appointments` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_Appointments_Users_PsychologistId` FOREIGN KEY (`PsychologistId`) REFERENCES `Users` (`Id`) ON DELETE RESTRICT,
    CONSTRAINT `FK_Appointments_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE RESTRICT
) CHARACTER SET=utf8mb4;


CREATE TABLE `Reviews` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NULL,
    `TextReview` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Rating` int NOT NULL,
    `TimeCreated` datetime(6) NOT NULL,
    CONSTRAINT `PK_Reviews` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_Reviews_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE SET NULL
) CHARACTER SET=utf8mb4;


CREATE TABLE `TestProgress` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `CurrentTestIndex` int NOT NULL,
    `CurrentQuestionIndex` int NOT NULL,
    `AnsweredQuestions` int NOT NULL,
    `TotalQuestions` int NOT NULL,
    `AnswersJsonEncrypted` longtext CHARACTER SET utf8mb4 NOT NULL,
    `TimeCreated` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `TimeUpdated` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `PK_TestProgress` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_TestProgress_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;


CREATE TABLE `TestResults` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NULL,
    `TestId` int NOT NULL,
    `TotalScoreEncrypted` text CHARACTER SET utf8mb4 NOT NULL,
    `InterpretationEncrypted` longtext CHARACTER SET utf8mb4 NULL,
    `UserContactEncrypted` text CHARACTER SET utf8mb4 NULL,
    `TimeCreated` datetime(6) NOT NULL,
    CONSTRAINT `PK_TestResults` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_TestResults_Tests_TestId` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_TestResults_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE SET NULL
) CHARACTER SET=utf8mb4;


CREATE UNIQUE INDEX `UX_Appointments_Client_Time` ON `Appointments` (`UserId`, `ActiveAppointmentDate`);


CREATE UNIQUE INDEX `UX_Appointments_Psychologist_Time` ON `Appointments` (`PsychologistId`, `ActiveAppointmentDate`);


CREATE INDEX `FK_ContactRequests_Duplicate` ON `ContactRequests` (`DuplicateOfId`);


CREATE INDEX `IX_ContactRequests_Contact_Time` ON `ContactRequests` (`NormalizedContact`, `TimeCreated`);


CREATE INDEX `IX_Reviews_UserId` ON `Reviews` (`UserId`);


CREATE INDEX `IX_TestAnswers_TestId` ON `TestAnswers` (`TestId`);


CREATE INDEX `IX_TestInterpretations_TestId` ON `TestInterpretations` (`TestId`);


CREATE UNIQUE INDEX `IX_TestProgress_UserId` ON `TestProgress` (`UserId`);


CREATE INDEX `IX_TestQuestions_TestId` ON `TestQuestions` (`TestId`);


CREATE INDEX `IX_TestResults_TestId` ON `TestResults` (`TestId`);


CREATE INDEX `IX_TestResults_UserId` ON `TestResults` (`UserId`);


CREATE UNIQUE INDEX `IX_Users_Email` ON `Users` (`Email`);


CREATE INDEX `IX_Users_RoleId` ON `Users` (`RoleId`);


