/* Hotel Reservation database (MySQL 8.0): create the database, five tables and sample data.
   Run the whole script in MySQL Workbench with the first lightning bolt.
   Safe to run again: it drops the old hotel database first.
   Tables are created parents first (GUEST, ROOM_TYPE, ROOM, RESERVATION, PAYMENT). */

DROP DATABASE IF EXISTS hotel;
CREATE DATABASE hotel;
USE hotel;

/* ---------- TABLES ---------- */

CREATE TABLE GUEST (
  GuestID    Int NOT NULL AUTO_INCREMENT,
  FirstName  VarChar(25) NOT NULL,
  LastName   VarChar(25) NOT NULL,
  Phone      Char(12) NULL,
  Email      VarChar(100) NOT NULL UNIQUE,
  CONSTRAINT Guest_PK PRIMARY KEY (GuestID)
);

CREATE TABLE ROOM_TYPE (
  TypeID        Int NOT NULL AUTO_INCREMENT,
  TypeName      VarChar(30) NOT NULL,
  PricePerNight Numeric(8,2) NOT NULL,
  CONSTRAINT RoomType_PK PRIMARY KEY (TypeID)
);

CREATE TABLE ROOM (
  RoomNumber Int NOT NULL,
  TypeID     Int NOT NULL,
  Floor      Int NOT NULL,
  CONSTRAINT Room_PK PRIMARY KEY (RoomNumber),
  CONSTRAINT Room_Type_FK FOREIGN KEY (TypeID) REFERENCES ROOM_TYPE (TypeID)
    ON UPDATE CASCADE
);

CREATE TABLE RESERVATION (
  ReservationID Int NOT NULL AUTO_INCREMENT,
  GuestID       Int NOT NULL,
  RoomNumber    Int NOT NULL,
  CheckIn       Date NOT NULL,
  CheckOut      Date NOT NULL,
  CONSTRAINT Resv_PK PRIMARY KEY (ReservationID),
  CONSTRAINT Resv_Guest_FK FOREIGN KEY (GuestID) REFERENCES GUEST (GuestID)
    ON UPDATE CASCADE,
  CONSTRAINT Resv_Room_FK FOREIGN KEY (RoomNumber) REFERENCES ROOM (RoomNumber)
    ON UPDATE CASCADE,
  CONSTRAINT Resv_Dates_CK CHECK (CheckOut > CheckIn)
);

CREATE TABLE PAYMENT (
  PaymentID     Int NOT NULL AUTO_INCREMENT,
  ReservationID Int NOT NULL,
  Amount        Numeric(8,2) NOT NULL,
  PaymentDate   Date NOT NULL,
  CONSTRAINT Pay_PK PRIMARY KEY (PaymentID),
  CONSTRAINT Pay_Resv_FK FOREIGN KEY (ReservationID) REFERENCES RESERVATION (ReservationID)
    ON UPDATE CASCADE
);

/* ---------- SAMPLE DATA (parents first so the foreign keys are satisfied) ---------- */

INSERT INTO GUEST (FirstName, LastName, Phone, Email) VALUES
  ('Maria',  'Lopez',   '604-555-0101', 'maria.lopez@example.com'),
  ('James',  'Chen',    '604-555-0102', 'james.chen@example.com'),
  ('Aisha',  'Khan',    '778-555-0103', 'aisha.khan@example.com'),
  ('Daniel', 'Smith',   '778-555-0104', 'daniel.smith@example.com'),
  ('Sofia',  'Novak',   '604-555-0105', 'sofia.novak@example.com'),
  ('Liam',   'Tremblay','250-555-0106', 'liam.tremblay@example.com');

INSERT INTO ROOM_TYPE (TypeName, PricePerNight) VALUES
  ('Standard', 120.00),
  ('Deluxe',   180.00),
  ('Suite',    300.00),
  ('Economy',   90.00),
  ('Family',   220.00);

INSERT INTO ROOM (RoomNumber, TypeID, Floor) VALUES
  (101, 1, 1),
  (102, 1, 1),
  (201, 2, 2),
  (202, 2, 2),
  (301, 3, 3),
  (302, 3, 3),
  (103, 4, 1),
  (203, 5, 2);

INSERT INTO RESERVATION (GuestID, RoomNumber, CheckIn, CheckOut) VALUES
  (1, 101, '2026-12-01', '2026-12-04'),
  (2, 102, '2026-12-02', '2026-12-05'),
  (3, 201, '2026-12-03', '2026-12-06'),
  (4, 202, '2026-12-10', '2026-12-12'),
  (5, 301, '2026-12-15', '2026-12-20'),
  (1, 201, '2026-12-20', '2026-12-22'),
  (6, 101, '2026-12-08', '2026-12-09'),
  (2, 302, '2026-12-24', '2026-12-27');

INSERT INTO PAYMENT (ReservationID, Amount, PaymentDate) VALUES
  (1, 360.00,  '2026-12-04'),
  (2, 100.00,  '2026-11-20'),
  (2, 260.00,  '2026-12-05'),
  (3, 540.00,  '2026-12-06'),
  (4, 360.00,  '2026-12-12'),
  (5, 500.00,  '2026-12-01'),
  (5, 1000.00, '2026-12-20'),
  (6, 360.00,  '2026-12-22'),
  (7, 120.00,  '2026-12-09');

/* ---------- CHECK THAT IT WORKED (expected: 6, 5, 8, 8, 9 rows) ---------- */

SELECT 'GUEST' AS TableName, COUNT(*) AS Total FROM GUEST
UNION SELECT 'ROOM_TYPE', COUNT(*) FROM ROOM_TYPE
UNION SELECT 'ROOM', COUNT(*) FROM ROOM
UNION SELECT 'RESERVATION', COUNT(*) FROM RESERVATION
UNION SELECT 'PAYMENT', COUNT(*) FROM PAYMENT;

/* ---------- REPORT QUERIES (run one at a time: select it, then press the lightning bolt) ---------- */

/* Report 1: guest stay history (change 'Lopez' to any last name) */
-- SELECT g.FirstName, g.LastName, r.RoomNumber, r.CheckIn, r.CheckOut
-- FROM GUEST AS g
--  JOIN RESERVATION AS r ON g.GuestID = r.GuestID
-- WHERE g.LastName = 'Lopez'
-- ORDER BY r.CheckIn;

/* Report 2: reservations between two dates (change both dates) */
-- SELECT r.ReservationID, g.LastName, r.RoomNumber, r.CheckIn, r.CheckOut
-- FROM RESERVATION AS r
--  JOIN GUEST AS g ON r.GuestID = g.GuestID
-- WHERE r.CheckIn BETWEEN '2026-12-01' AND '2026-12-15'
-- ORDER BY r.CheckIn;

/* Report 3: revenue per room type (3 tables joined: 2 join conditions) */
-- SELECT t.TypeName, SUM(p.Amount) AS TotalRevenue
-- FROM ROOM_TYPE AS t
--  JOIN ROOM AS rm ON t.TypeID = rm.TypeID
--  JOIN RESERVATION AS r ON rm.RoomNumber = r.RoomNumber
--  JOIN PAYMENT AS p ON r.ReservationID = p.ReservationID
-- GROUP BY t.TypeID, t.TypeName
-- ORDER BY TotalRevenue DESC;

/* Report 4: rooms available on one night (change the date twice: both are the same night) */
-- SELECT rm.RoomNumber, t.TypeName, t.PricePerNight
-- FROM ROOM AS rm
--  JOIN ROOM_TYPE AS t ON rm.TypeID = t.TypeID
-- WHERE rm.RoomNumber NOT IN
--   (SELECT RoomNumber FROM RESERVATION
--    WHERE CheckIn <= '2026-12-03' AND CheckOut > '2026-12-03')
-- ORDER BY rm.RoomNumber;
