-- MediBill - Role Extension Migration
-- Adds 'patient' role and links patients to user accounts
-- Run: mysql -u root medibill < database/migration-roles.sql

USE medibill;

-- 1. Expand the role ENUM to include 'patient'
ALTER TABLE users
  MODIFY COLUMN role ENUM('admin', 'receptionist', 'doctor', 'patient')
  NOT NULL DEFAULT 'receptionist';

-- 2. Add user_id FK to patients table (mirrors doctors.user_id)
ALTER TABLE patients
  ADD COLUMN user_id INT NULL AFTER id,
  ADD CONSTRAINT fk_patients_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- 3. Insert a test doctor user (Dr. Sarah Johnson, doctor id=2)
INSERT INTO users (username, email, password_hash, role) VALUES
('dr.johnson', 'johnson@medibill.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'doctor');
-- Link to doctors row id=2
UPDATE doctors SET user_id = LAST_INSERT_ID() WHERE id = 2;

-- 4. Insert test patient users (password: admin123)
INSERT INTO users (username, email, password_hash, role) VALUES
('patient.james', 'james.w@email.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'patient');
UPDATE patients SET user_id = LAST_INSERT_ID() WHERE id = 1;

INSERT INTO users (username, email, password_hash, role) VALUES
('patient.maria', 'maria.g@email.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'patient');
UPDATE patients SET user_id = LAST_INSERT_ID() WHERE id = 2;
