-- RISE 2027 — PostgreSQL Schema
-- Run against your PostgreSQL database when connecting an external DB server.

CREATE TABLE IF NOT EXISTS registrations (
  id                UUID PRIMARY KEY,
  registration_id   VARCHAR(32) UNIQUE NOT NULL,
  name              VARCHAR(160) NOT NULL,
  email             VARCHAR(255) UNIQUE NOT NULL,
  mobile            VARCHAR(32) NOT NULL,
  designation       VARCHAR(24) NOT NULL CHECK (designation IN ('student', 'academia', 'industry')),
  degree            VARCHAR(16) NOT NULL DEFAULT '',
  specialization    VARCHAR(160) NOT NULL DEFAULT '',
  organization      VARCHAR(200) NOT NULL DEFAULT '',
  role              VARCHAR(160) NOT NULL DEFAULT '',
  payment_method    VARCHAR(24) NOT NULL CHECK (payment_method IN ('upi', 'card', 'netbanking')),
  payment_ref       VARCHAR(160) NOT NULL DEFAULT '',
  amount_inr        INTEGER NOT NULL DEFAULT 99,
  payment_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  payment_status    VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('paid', 'pending')),
  transaction_id    VARCHAR(64) UNIQUE NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_registrations_reg_id ON registrations (registration_id);
CREATE INDEX IF NOT EXISTS idx_registrations_designation ON registrations (designation);
CREATE INDEX IF NOT EXISTS idx_registrations_payment_confirmed ON registrations (payment_confirmed);
