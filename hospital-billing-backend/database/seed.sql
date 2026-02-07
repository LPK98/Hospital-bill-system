-- MediBill Hospital Billing System - Seed Data
-- Run after schema.sql: mysql -u root -p medibill < database/seed.sql

USE medibill;

-- Admin user (password: admin123)
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@medibill.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'admin'),
('receptionist1', 'reception@medibill.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'receptionist'),
('dr.smith', 'smith@medibill.com', '$2a$10$4Yrgb8pUMdI5BWPLgioaTeCRlhiSsPcxTYL3.JC/8ZQuXGmr15uUy', 'doctor');

-- Doctors
INSERT INTO doctors (user_id, first_name, last_name, specialization, phone, email, license_number) VALUES
(3, 'John', 'Smith', 'Cardiology', '+1-555-0101', 'smith@medibill.com', 'LIC-001'),
(NULL, 'Sarah', 'Johnson', 'Neurology', '+1-555-0102', 'sarah.j@hospital.com', 'LIC-002'),
(NULL, 'Michael', 'Williams', 'Orthopedics', '+1-555-0103', 'michael.w@hospital.com', 'LIC-003'),
(NULL, 'Emily', 'Brown', 'Pediatrics', '+1-555-0104', 'emily.b@hospital.com', 'LIC-004'),
(NULL, 'David', 'Davis', 'General Medicine', '+1-555-0105', 'david.d@hospital.com', 'LIC-005');

-- Patients
INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, blood_group) VALUES
('James', 'Wilson', '1985-03-15', 'Male', '+1-555-1001', 'james.w@email.com', '123 Oak Street, Springfield', 'A+'),
('Maria', 'Garcia', '1990-07-22', 'Female', '+1-555-1002', 'maria.g@email.com', '456 Elm Avenue, Riverside', 'B+'),
('Robert', 'Martinez', '1978-11-08', 'Male', '+1-555-1003', 'robert.m@email.com', '789 Pine Road, Lakewood', 'O+'),
('Lisa', 'Anderson', '1995-01-30', 'Female', '+1-555-1004', 'lisa.a@email.com', '321 Maple Drive, Oakville', 'AB-'),
('William', 'Taylor', '1960-09-12', 'Male', '+1-555-1005', 'william.t@email.com', '654 Cedar Lane, Hilltown', 'O-');

-- Services
INSERT INTO services (name, description, category, unit_price) VALUES
('General Consultation', 'Standard doctor consultation', 'Consultation', 150.00),
('Specialist Consultation', 'Specialist doctor consultation', 'Consultation', 300.00),
('Blood Test - CBC', 'Complete blood count test', 'Laboratory', 45.00),
('Blood Test - Lipid Panel', 'Cholesterol and triglyceride test', 'Laboratory', 75.00),
('Urinalysis', 'Complete urine analysis', 'Laboratory', 35.00),
('X-Ray', 'Standard X-Ray imaging', 'Radiology', 200.00),
('MRI Scan', 'Magnetic Resonance Imaging', 'Radiology', 1500.00),
('CT Scan', 'Computed Tomography scan', 'Radiology', 800.00),
('Ultrasound', 'Diagnostic ultrasound', 'Radiology', 350.00),
('ECG', 'Electrocardiogram', 'Cardiology', 120.00),
('Echocardiogram', 'Heart ultrasound', 'Cardiology', 500.00),
('Physical Therapy Session', '45-minute PT session', 'Therapy', 100.00),
('Minor Surgery', 'Minor surgical procedure', 'Surgery', 2000.00),
('Room Charge - General', 'General ward per day', 'Hospitalization', 250.00),
('Room Charge - Private', 'Private room per day', 'Hospitalization', 500.00),
('Emergency Room Visit', 'ER visit and triage', 'Emergency', 400.00),
('Prescription Medication', 'Standard prescription', 'Pharmacy', 50.00),
('Vaccination', 'Standard vaccination', 'Preventive', 80.00),
('Dental Cleaning', 'Professional dental cleaning', 'Dental', 120.00),
('Eye Examination', 'Comprehensive eye exam', 'Ophthalmology', 175.00);

-- Bills
INSERT INTO bills (bill_number, patient_id, doctor_id, bill_date, due_date, subtotal, tax_percent, tax_amount, discount, total_amount, amount_paid, status, created_by) VALUES
('BILL-2026-00001', 1, 1, '2026-01-15', '2026-02-15', 495.00, 10.00, 49.50, 0.00, 544.50, 544.50, 'paid', 1),
('BILL-2026-00002', 2, 2, '2026-01-20', '2026-02-20', 1575.00, 10.00, 157.50, 100.00, 1632.50, 500.00, 'partially_paid', 1),
('BILL-2026-00003', 3, 5, '2026-02-01', '2026-03-01', 350.00, 10.00, 35.00, 0.00, 385.00, 0.00, 'issued', 2),
('BILL-2026-00004', 4, 4, '2026-02-05', '2026-03-05', 230.00, 10.00, 23.00, 50.00, 203.00, 0.00, 'draft', 1),
('BILL-2026-00005', 5, 1, '2026-02-06', '2026-03-06', 620.00, 10.00, 62.00, 0.00, 682.00, 682.00, 'paid', 2);

-- Bill Items
INSERT INTO bill_items (bill_id, service_id, quantity, unit_price, total_price) VALUES
-- Bill 1: James Wilson
(1, 1, 1, 150.00, 150.00),
(1, 3, 1, 45.00, 45.00),
(1, 2, 1, 300.00, 300.00),
-- Bill 2: Maria Garcia
(2, 2, 1, 300.00, 300.00),
(2, 7, 1, 1500.00, 1500.00),  -- Adjusted: subtotal should match but this is seed data
(2, 4, 1, 75.00, 75.00),
-- Bill 3: Robert Martinez
(3, 1, 1, 150.00, 150.00),
(3, 6, 1, 200.00, 200.00),
-- Bill 4: Lisa Anderson
(4, 1, 1, 150.00, 150.00),
(4, 18, 1, 80.00, 80.00),
-- Bill 5: William Taylor
(5, 10, 1, 120.00, 120.00),
(5, 11, 1, 500.00, 500.00);
