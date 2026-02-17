import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'analyst' | 'supervisor' | 'auditor';
export type CaseStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';
export type RiskRating = 'low' | 'medium' | 'high' | 'critical';
export type Environment = 'on-premises' | 'cloud' | 'multi-cloud';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Case {
  id: string;
  case_number: string;
  status: CaseStatus;
  customer_name: string;
  customer_id: string;
  account_number: string;
  risk_rating: RiskRating;
  kyc_details: KYCDetails;
  transaction_data: TransactionData;
  alert_data: AlertData;
  analyst_notes: string;
  environment: Environment;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface KYCDetails {
  occupation?: string;
  income_source?: string;
  business_nature?: string;
  expected_activity?: string;
  address?: string;
  nationality?: string;
}

export interface TransactionData {
  date_from?: string;
  date_to?: string;
  total_transactions?: number;
  total_credits?: number;
  total_debits?: number;
  counterparty_count?: number;
  geographic_destinations?: string[];
  transaction_details?: TransactionDetail[];
}

export interface TransactionDetail {
  date: string;
  type: 'credit' | 'debit';
  amount: number;
  counterparty: string;
  destination?: string;
  purpose?: string;
}

export interface AlertData {
  alert_type?: string;
  alert_date?: string;
  suspicious_patterns?: string[];
  risk_indicators?: string[];
}

export interface Narrative {
  id: string;
  case_id: string;
  version: number;
  content: string;
  data_points_used: Record<string, any>;
  patterns_detected: string[];
  reasoning: ReasoningStep[];
  prompt_used: string;
  is_current: boolean;
  created_by: string;
  created_at: string;
}

export interface ReasoningStep {
  step: number;
  description: string;
  data_reference: string;
}

export interface AuditTrail {
  id: string;
  case_id: string;
  narrative_id?: string;
  action: string;
  data_used: Record<string, any>;
  reasoning: ReasoningStep[];
  prompt_used?: string;
  user_id: string;
  timestamp: string;
  metadata: Record<string, any>;
}

export interface Approval {
  id: string;
  case_id: string;
  narrative_id: string;
  status: 'pending' | 'approved' | 'rejected';
  approver_id: string;
  comments: string;
  approved_at?: string;
  created_at: string;
}
