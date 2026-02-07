-- MediBill Hospital Billing System - Database Schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS medibill;
USE medibill;

-- ============================================
-- USERS (authentication - admins, staff)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(50)     NOT NULL UNIQUE,
    email           VARCHAR(100)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    role            ENUM('admin', 'receptionist', 'doctor') NOT NULL DEFAULT 'receptionist',
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- DOCTORS
-- ============================================
CREATE TABLE IF NOT EXISTS doctors (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    user_id         INT             NULL,
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100)    NOT NULL,
    specialization  VARCHAR(150)    NOT NULL,
    phone           VARCHAR(20),
    email           VARCHAR(100),
    license_number  VARCHAR(50)     UNIQUE,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================
-- PATIENTS
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100)    NOT NULL,
    date_of_birth   DATE            NOT NULL,
    gender          ENUM('Male', 'Female', 'Other') NOT NULL,
    phone           VARCHAR(20)     NOT NULL,
    email           VARCHAR(100),
    address         TEXT,
    blood_group     VARCHAR(5),
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- SERVICES (catalog of billable services)
-- ============================================
CREATE TABLE IF NOT EXISTS services (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200)    NOT NULL,
    description     TEXT,
    category        VARCHAR(100),
    unit_price      DECIMAL(10,2)   NOT NULL,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- BILLS (invoice header)
-- ============================================
CREATE TABLE IF NOT EXISTS bills (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    bill_number     VARCHAR(30)     NOT NULL UNIQUE,
    patient_id      INT             NOT NULL,
    doctor_id       INT             NULL,
    bill_date       DATE            NOT NULL,
    due_date        DATE,
    subtotal        DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    tax_percent     DECIMAL(5,2)    NOT NULL DEFAULT 0.00,
    tax_amount      DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    discount        DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    total_amount    DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    amount_paid     DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    status          ENUM('draft', 'issued', 'paid', 'partially_paid', 'cancelled')
                                    NOT NULL DEFAULT 'draft',
    notes           TEXT,
    created_by      INT             NULL,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
    FOREIGN KEY (doctor_id)  REFERENCES doctors(id)  ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id)    ON DELETE SET NULL
);

-- ============================================
-- BILL_ITEMS (invoice line items)
-- ============================================
CREATE TABLE IF NOT EXISTS bill_items (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    bill_id         INT             NOT NULL,
    service_id      INT             NOT NULL,
    description     VARCHAR(255),
    quantity        INT             NOT NULL DEFAULT 1,
    unit_price      DECIMAL(10,2)   NOT NULL,
    total_price     DECIMAL(12,2)   NOT NULL,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bill_id)    REFERENCES bills(id)    ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_bills_patient      ON bills(patient_id);
CREATE INDEX idx_bills_doctor       ON bills(doctor_id);
CREATE INDEX idx_bills_status       ON bills(status);
CREATE INDEX idx_bills_bill_date    ON bills(bill_date);
CREATE INDEX idx_bill_items_bill    ON bill_items(bill_id);
CREATE INDEX idx_doctors_user       ON doctors(user_id);
CREATE INDEX idx_patients_phone     ON patients(phone);
