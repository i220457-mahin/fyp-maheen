-- ============================================================
-- Migration 001: Persistence Layer for User Profiles
-- Run this against your PostgreSQL database
-- ============================================================

-- 1. Update users table: add resume_text and writing_style columns
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS resume_text TEXT,
  ADD COLUMN IF NOT EXISTS writing_style VARCHAR(100);

-- 2. Create proposals table
CREATE TABLE IF NOT EXISTS proposals (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_title     VARCHAR(255),
  job_description TEXT,
  generated_proposal JSONB,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- 3. Ensure leads.generated_email is JSONB and has user_id linkage
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_proposals_user_id ON proposals(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
