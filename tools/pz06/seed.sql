INSERT INTO Roles (Id,Name) VALUES (1,'Client'),(2,'Psychologist');
INSERT INTO Users (Id,Email,PasswordHash,RoleId,IsEmailConfirmed,TimeCreated)
WITH RECURSIVE seq AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM seq WHERE n<20)
SELECT n, CONCAT('client',n,'@example.invalid'),'LAB_ONLY',1,1,NOW() FROM seq;
INSERT INTO Users (Id,Email,PasswordHash,RoleId,IsEmailConfirmed,TimeCreated)
VALUES (21,'psychologist@example.invalid','LAB_ONLY',2,1,NOW());
INSERT INTO Appointments (UserId,PsychologistId,AppointmentDate,Status,TimeCreated)
VALUES (1,21,TIMESTAMP(CURDATE()+INTERVAL 2 DAY,'10:00:00'),'Confirmed',NOW()),
       (2,21,TIMESTAMP(CURDATE()+INTERVAL 2 DAY,'11:00:00'),'Confirmed',NOW());
INSERT INTO Appointments (UserId,PsychologistId,AppointmentDate,Status,TimeCreated)
WITH RECURSIVE seq AS (SELECT 0 AS n UNION ALL SELECT n+1 FROM seq WHERE n<67)
SELECT 1+MOD(n,20),21,TIMESTAMP(DATE_ADD(CURDATE(),INTERVAL (3+FLOOR(n/5)) DAY),MAKETIME(10+MOD(n,5),0,0)),'Confirmed',NOW() FROM seq;
