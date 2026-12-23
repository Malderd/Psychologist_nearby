-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: psychologistisnearby
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.6

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `Appointments`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Appointments` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `UserId` int NOT NULL,
  `PsychologistId` int NOT NULL,
  `AppointmentDate` datetime NOT NULL,
  `Status` varchar(50) NOT NULL DEFAULT 'Confirmed',
  `TimeCreated` datetime DEFAULT CURRENT_TIMESTAMP,
    `ActiveAppointmentDate` datetime GENERATED ALWAYS AS (
    CASE
      WHEN `Status` = 'Confirmed' THEN `AppointmentDate`
      ELSE NULL
    END
  ) STORED,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `UX_Appointments_Psychologist_Time` (`PsychologistId`, `ActiveAppointmentDate`),
  UNIQUE KEY `UX_Appointments_Client_Time` (`UserId`, `ActiveAppointmentDate`),
  KEY `FK_Appointments_User` (`UserId`),
  KEY `FK_Appointments_Psychologist` (`PsychologistId`),
  CONSTRAINT `FK_Appointments_Psychologist` FOREIGN KEY (`PsychologistId`) REFERENCES `Users` (`Id`) ON DELETE RESTRICT,
  CONSTRAINT `FK_Appointments_User` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `ContactRequests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ContactRequests` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) NOT NULL,
  `Contact` varchar(100) NOT NULL,
  `NormalizedContact` varchar(100) NOT NULL,
  `Service` varchar(100) DEFAULT NULL,
  `Message` varchar(1000) NOT NULL,
  `Status` varchar(30) NOT NULL DEFAULT 'New',
  `DuplicateOfId` int DEFAULT NULL,
  `TimeCreated` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `IX_ContactRequests_Contact_Time` (`NormalizedContact`,`TimeCreated`),
  KEY `FK_ContactRequests_Duplicate` (`DuplicateOfId`),
  CONSTRAINT `FK_ContactRequests_Duplicate` FOREIGN KEY (`DuplicateOfId`) REFERENCES `ContactRequests` (`Id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;


--
-- Table structure for table `Reviews`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Reviews` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `UserId` int DEFAULT NULL,
  `TextReview` text NOT NULL,
  `Rating` int NOT NULL,
  `TimeCreated` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `UserId` (`UserId`),
  CONSTRAINT `Reviews_ibfk_1` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE SET NULL,
  CONSTRAINT `Reviews_chk_1` CHECK ((`Rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `Roles`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Roles` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `Name` (`Name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `TestAnswers`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TestAnswers` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `TestId` int NOT NULL,
  `AnswerText` varchar(255) NOT NULL,
  `Score` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`Id`),
  KEY `TestId` (`TestId`),
  CONSTRAINT `TestAnswers_ibfk_1` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `TestInterpretations`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TestInterpretations` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `TestId` int NOT NULL,
  `MinScore` int NOT NULL,
  `MaxScore` int NOT NULL,
  `StatusText` varchar(255) NOT NULL,
  `RecommendationText` text,
  PRIMARY KEY (`Id`),
  KEY `TestId` (`TestId`),
  CONSTRAINT `TestInterpretations_ibfk_1` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `TestQuestions`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TestQuestions` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `TestId` int NOT NULL,
  `QuestionText` text NOT NULL,
  `SortOrder` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`Id`),
  KEY `TestId` (`TestId`),
  CONSTRAINT `TestQuestions_ibfk_1` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `TestResults`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TestResults` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `UserId` int DEFAULT NULL,
  `TestId` int NOT NULL,
  `TotalScore` int NOT NULL,
  `Interpretation` text,
  `UserContact` varchar(255) DEFAULT NULL,
  `TimeCreated` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  KEY `UserId` (`UserId`),
  KEY `TestId` (`TestId`),
  CONSTRAINT `TestResults_ibfk_1` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE SET NULL,
  CONSTRAINT `TestResults_ibfk_2` FOREIGN KEY (`TestId`) REFERENCES `Tests` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `Tests`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Tests` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `Title` varchar(200) NOT NULL,
  `Description` text,
  `IsPublished` tinyint(1) NOT NULL DEFAULT '1',
  `TimeCreated` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `Users`
--

/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Users` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `Email` varchar(256) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `Name` varchar(150) DEFAULT NULL,
  `Surname` varchar(150) DEFAULT NULL,
  `Phone` varchar(20) DEFAULT NULL,
  `RoleId` int NOT NULL DEFAULT '1',
  `IsEmailConfirmed` tinyint(1) NOT NULL DEFAULT '0',
  `EmailConfirmationCode` varchar(6) DEFAULT NULL,
  `CodeExpiryTime` datetime DEFAULT NULL,
  `TimeCreated` datetime DEFAULT CURRENT_TIMESTAMP,
  `PasswordResetCode` varchar(6) DEFAULT NULL,
  `PasswordResetExpiryTime` datetime DEFAULT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `Email` (`Email`),
  KEY `RoleId` (`RoleId`),
  CONSTRAINT `Users_ibfk_1` FOREIGN KEY (`RoleId`) REFERENCES `Roles` (`Id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14  8:18:11
-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: psychologistisnearby
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.6

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `Roles`
--

/*!40000 ALTER TABLE `Roles` DISABLE KEYS */;
INSERT INTO `Roles` VALUES (1,'Client'),(2,'Psychologist');
/*!40000 ALTER TABLE `Roles` ENABLE KEYS */;

--
-- Dumping data for table `Tests`
--

/*!40000 ALTER TABLE `Tests` DISABLE KEYS */;
INSERT INTO `Tests` VALUES (1,'Оценка симптомов депрессии (PHQ-9)','Как часто за последние 2 недели вас беспокоило следующее:',1,'2026-10-13 11:13:36'),(2,'Оценка уровня тревожности (GAD-7)','Как часто за последние 2 недели вас беспокоило следующее:',1,'2026-10-13 11:13:36');
/*!40000 ALTER TABLE `Tests` ENABLE KEYS */;

--
-- Dumping data for table `TestQuestions`
--

/*!40000 ALTER TABLE `TestQuestions` DISABLE KEYS */;
INSERT INTO `TestQuestions` VALUES (1,1,'нежелание что-либо делать',1),(2,1,'плохое настроение, подавленность или чувство безысходности',2),(3,1,'прерывистый или слишком долгий сон, сложности с засыпанием',3),(4,1,'утомлённость или упадок сил',4),(5,1,'плохой аппетит или переедание',5),(6,1,'негативный внутренний диалог',6),(7,1,'сложность с концентрацией даже на простых задачах',7),(8,1,'сильная заторможенность или взбудораженность, заметные окружающим',8),(9,2,'нервозность, тревожность или ощущение, что вы на грани срыва',1),(10,2,'неспособность справиться с волнением и успокоиться',2),(11,2,'чрезмерные переживания по разным поводам',3),(12,2,'неспособность расслабиться',4),(13,2,'были настолько взволнованы, что не могли усидеть на месте',5),(14,2,'замечали за собой повышенную раздражительность',6),(15,2,'страх, что может случиться что-то ужасное',7);
/*!40000 ALTER TABLE `TestQuestions` ENABLE KEYS */;

--
-- Dumping data for table `TestAnswers`
--

/*!40000 ALTER TABLE `TestAnswers` DISABLE KEYS */;
INSERT INTO `TestAnswers` VALUES (1,1,'Ни разу',0),(2,1,'Несколько раз',1),(3,1,'Более половины дней',2),(4,1,'Почти каждый день',3),(5,2,'Ни разу',0),(6,2,'Несколько раз',1),(7,2,'Более половины дней',2),(8,2,'Почти каждый день',3);
/*!40000 ALTER TABLE `TestAnswers` ENABLE KEYS */;

--
-- Dumping data for table `TestInterpretations`
--

/*!40000 ALTER TABLE `TestInterpretations` DISABLE KEYS */;
INSERT INTO `TestInterpretations` VALUES (1,1,0,4,'нормальное состояние','тренер работает'),(2,1,5,9,'легкое эмоциональное расстройство (выгорание)','тренер работает'),(3,1,10,14,'умеренная депрессия','рекомендована консультация психотерапевта'),(4,1,15,19,'депрессия средней тяжести','рекомендована консультация психотерапевта'),(5,1,20,100,'тяжёлая депрессия','тренер работает только с одобрения врача'),(6,2,0,4,'минимальная тревожность/норма','тренер работает'),(7,2,5,9,'низкая тревожность','тренер работает'),(8,2,10,14,'умеренная тревожность','рекомендована консультация психотерапевта'),(9,2,15,100,'ярко-выраженная тревожность','тренер работает только с одобрения врача');
/*!40000 ALTER TABLE `TestInterpretations` ENABLE KEYS */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14  8:18:17
