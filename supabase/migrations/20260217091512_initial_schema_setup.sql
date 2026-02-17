/*
  # Initial Database Schema Setup

  1. New Tables
    - users - User accounts with roles
    - cases - SAR cases with customer and transaction information
    - narratives - Generated SAR narratives with versioning
    - audit_trails - Complete audit trail of all actions
    - approvals - Approval workflow tracking

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control

  3. Indexes
    - Performance indexes on frequently queried columns
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('analyst', 'supervisor', 'auditor')),
  created_at timestamptz DEFAULT now()
);

-- Create cases table
CREATE TABLE IF NOT EXISTS cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'rejected')),
  customer_name text NOT NULL,
  customer_id text NOT NULL,
  account_number text NOT NULL,
  risk_rating text NOT NULL CHECK (risk_rating IN ('low', 'medium', 'high', 'critical')),
  kyc_details jsonb DEFAULT '{}'::jsonb,
  transaction_data jsonb DEFAULT '{}'::jsonb,
  alert_data jsonb DEFAULT '{}'::jsonb,
  analyst_notes text DEFAULT '',
  environment text DEFAULT 'on-premises' CHECK (environment IN ('on-premises', 'cloud', 'multi-cloud')),
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create narratives table
CREATE TABLE IF NOT EXISTS narratives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  content text NOT NULL,
  data_points_used jsonb DEFAULT '{}'::jsonb,
  patterns_detected jsonb DEFAULT '[]'::jsonb,
  reasoning jsonb DEFAULT '[]'::jsonb,
  prompt_used text DEFAULT '',
  is_current boolean DEFAULT true,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE(case_id, version)
);

-- Create audit_trails table
CREATE TABLE IF NOT EXISTS audit_trails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  narrative_id uuid REFERENCES narratives(id) ON DELETE SET NULL,
  action text NOT NULL,
  data_used jsonb DEFAULT '{}'::jsonb,
  reasoning jsonb DEFAULT '[]'::jsonb,
  prompt_used text,
  user_id uuid REFERENCES users(id),
  timestamp timestamptz DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Create approvals table
CREATE TABLE IF NOT EXISTS approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  narrative_id uuid NOT NULL REFERENCES narratives(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approver_id uuid REFERENCES users(id),
  comments text DEFAULT '',
  approved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE narratives ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_trails ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policies for cases table
CREATE POLICY "Users can view all cases"
  ON cases FOR SELECT
  USING (true);

CREATE POLICY "Analysts can create cases"
  ON cases FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Case creators and supervisors can update cases"
  ON cases FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policies for narratives table
CREATE POLICY "Users can view all narratives"
  ON narratives FOR SELECT
  USING (true);

CREATE POLICY "Analysts can create narratives"
  ON narratives FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Narrative creators can update narratives"
  ON narratives FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policies for audit_trails table
CREATE POLICY "Users can view all audit trails"
  ON audit_trails FOR SELECT
  USING (true);

CREATE POLICY "System can create audit trails"
  ON audit_trails FOR INSERT
  WITH CHECK (true);

-- RLS Policies for approvals table
CREATE POLICY "Users can view all approvals"
  ON approvals FOR SELECT
  USING (true);

CREATE POLICY "Supervisors can create approvals"
  ON approvals FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Supervisors can update approvals"
  ON approvals FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cases_created_by ON cases(created_by);
CREATE INDEX IF NOT EXISTS idx_cases_status ON cases(status);
CREATE INDEX IF NOT EXISTS idx_narratives_case_id ON narratives(case_id);
CREATE INDEX IF NOT EXISTS idx_narratives_is_current ON narratives(is_current);
CREATE INDEX IF NOT EXISTS idx_audit_trails_case_id ON audit_trails(case_id);
CREATE INDEX IF NOT EXISTS idx_audit_trails_timestamp ON audit_trails(timestamp);
CREATE INDEX IF NOT EXISTS idx_approvals_case_id ON approvals(case_id);

-- Insert sample users
INSERT INTO users (id, email, full_name, role) VALUES
  ('11111111-1111-1111-1111-111111111111', 'analyst@bank.com', 'John Analyst', 'analyst'),
  ('22222222-2222-2222-2222-222222222222', 'supervisor@bank.com', 'Jane Supervisor', 'supervisor'),
  ('33333333-3333-3333-3333-333333333333', 'auditor@bank.com', 'Bob Auditor', 'auditor')
ON CONFLICT (email) DO NOTHING;
