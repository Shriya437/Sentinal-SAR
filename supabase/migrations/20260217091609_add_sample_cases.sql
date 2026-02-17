/*
  # Add Sample Cases with Different Risk Levels

  This migration adds 4 preloaded sample cases to the database:
  
  1. Low Risk Case - Arjun Traders
     - Small business with regular transactions
     - Normal activity pattern
     - Risk Level Low
  
  2. Medium Risk Case - Priya Exports
     - Growing business with international exposure
     - Some unusual patterns but explainable
     - Risk Level Medium
  
  3. High Risk Case - Mohan Enterprises
     - Multiple suspicious patterns detected
     - Large aggregate credits with rapid transfers
     - Risk Level High
  
  4. Critical Risk Case - Sharma Financial Services
     - Severe structuring patterns
     - Complex layering activity
     - Multiple high-risk indicators
     - Risk Level Critical
  
  Each case includes complete customer information, KYC details, transaction data,
  and alert information appropriate for their risk level.
*/

-- Insert sample user (analyst who created these cases)
INSERT INTO users (id, email, full_name, role) VALUES
  ('99999999-9999-9999-9999-999999999999', 'system@bank.com', 'System Admin', 'analyst')
ON CONFLICT (email) DO NOTHING;

-- Low Risk Case
INSERT INTO cases (id, case_number, status, customer_name, customer_id, account_number, risk_rating, kyc_details, transaction_data, alert_data, analyst_notes, environment, created_by, created_at, updated_at) VALUES
(
  '10000000-0000-0000-0000-000000000001',
  'SAR-2024-LOW-001',
  'draft',
  'Arjun Traders',
  'CUST-2024-1001',
  'ACC-1234567890',
  'low',
  '{"occupation": "Business Owner", "business_nature": "Retail Trading", "income_source": "Business Revenue", "expected_activity": "Monthly transactions of ₹2-5 lakhs", "address": "Shop 12, Nehru Market, Delhi", "nationality": "Indian"}'::jsonb,
  '{"date_from": "2024-01-01", "date_to": "2024-01-31", "total_transactions": 8, "total_credits": 320000, "total_debits": 285000, "counterparty_count": 6, "geographic_destinations": ["Delhi", "Noida", "Gurgaon"], "transaction_details": [{"date": "2024-01-05", "type": "credit", "amount": 45000, "counterparty": "Ramesh Textiles", "destination": "Delhi", "purpose": "Payment"}, {"date": "2024-01-08", "type": "credit", "amount": 38000, "counterparty": "Lakshmi Stores", "destination": "Noida", "purpose": "Payment"}, {"date": "2024-01-12", "type": "credit", "amount": 52000, "counterparty": "Kumar Wholesale", "destination": "Delhi", "purpose": "Payment"}, {"date": "2024-01-15", "type": "debit", "amount": 95000, "counterparty": "National Suppliers", "destination": "Delhi", "purpose": "Purchase"}, {"date": "2024-01-18", "type": "credit", "amount": 41000, "counterparty": "Singh Trading", "destination": "Delhi", "purpose": "Payment"}, {"date": "2024-01-22", "type": "credit", "amount": 55000, "counterparty": "Verma Enterprises", "destination": "Gurgaon", "purpose": "Payment"}, {"date": "2024-01-25", "type": "debit", "amount": 120000, "counterparty": "Wholesale Hub", "destination": "Delhi", "purpose": "Purchase"}, {"date": "2024-01-28", "type": "credit", "amount": 89000, "counterparty": "Gupta Brothers", "destination": "Delhi", "purpose": "Payment"}]}'::jsonb,
  '{"alert_type": "Routine Review", "alert_date": "2024-02-01", "suspicious_patterns": [], "risk_indicators": ["Standard business activity"]}'::jsonb,
  'Regular business activity consistent with retail trading. All transactions are within expected range for the business type. No suspicious patterns detected.',
  'on-premises',
  '99999999-9999-9999-9999-999999999999',
  '2024-02-01 10:00:00+00',
  '2024-02-01 10:00:00+00'
)
ON CONFLICT (case_number) DO NOTHING;

-- Medium Risk Case
INSERT INTO cases (id, case_number, status, customer_name, customer_id, account_number, risk_rating, kyc_details, transaction_data, alert_data, analyst_notes, environment, created_by, created_at, updated_at) VALUES
(
  '10000000-0000-0000-0000-000000000002',
  'SAR-2024-MED-002',
  'draft',
  'Priya Exports Pvt Ltd',
  'CUST-2024-2002',
  'ACC-2345678901',
  'medium',
  '{"occupation": "Import/Export Business", "business_nature": "International Trade", "income_source": "Export Commissions", "expected_activity": "Monthly transactions of ₹10-20 lakhs", "address": "301, Trade Tower, Mumbai, Maharashtra", "nationality": "Indian"}'::jsonb,
  '{"date_from": "2024-01-10", "date_to": "2024-01-25", "total_transactions": 12, "total_credits": 1850000, "total_debits": 1620000, "counterparty_count": 9, "geographic_destinations": ["Mumbai", "Singapore", "UAE", "Hong Kong"], "transaction_details": [{"date": "2024-01-10", "type": "credit", "amount": 220000, "counterparty": "Global Traders LLC", "destination": "Singapore", "purpose": "Export Payment"}, {"date": "2024-01-11", "type": "credit", "amount": 185000, "counterparty": "International Corp", "destination": "UAE", "purpose": "Commission"}, {"date": "2024-01-13", "type": "credit", "amount": 195000, "counterparty": "Asia Trading Co", "destination": "Hong Kong", "purpose": "Payment"}, {"date": "2024-01-14", "type": "debit", "amount": 420000, "counterparty": "Logistics Services", "destination": "Mumbai", "purpose": "Shipping Charges"}, {"date": "2024-01-16", "type": "credit", "amount": 310000, "counterparty": "Merchant Services", "destination": "Singapore", "purpose": "Trade Payment"}, {"date": "2024-01-17", "type": "credit", "amount": 275000, "counterparty": "Export Hub Ltd", "destination": "UAE", "purpose": "Settlement"}, {"date": "2024-01-19", "type": "debit", "amount": 580000, "counterparty": "Customs Clearing", "destination": "Mumbai", "purpose": "Duty Payment"}, {"date": "2024-01-20", "type": "credit", "amount": 165000, "counterparty": "Trade Finance Co", "destination": "Singapore", "purpose": "Payment"}, {"date": "2024-01-22", "type": "credit", "amount": 240000, "counterparty": "International Buyers", "destination": "UAE", "purpose": "Invoice Settlement"}, {"date": "2024-01-23", "type": "debit", "amount": 320000, "counterparty": "Port Services", "destination": "Mumbai", "purpose": "Port Charges"}, {"date": "2024-01-24", "type": "credit", "amount": 145000, "counterparty": "Overseas Partners", "destination": "Hong Kong", "purpose": "Commission"}, {"date": "2024-01-25", "type": "credit", "amount": 115000, "counterparty": "Export Agency", "destination": "Singapore", "purpose": "Payment"}]}'::jsonb,
  '{"alert_type": "International Activity Alert", "alert_date": "2024-01-26", "suspicious_patterns": ["Multiple international transfers", "High transaction volume"], "risk_indicators": ["Cross-border transactions", "Multiple jurisdictions"]}'::jsonb,
  'Customer engaged in international trade with multiple jurisdictions. Higher than usual transaction velocity but consistent with export business. International transfers to known trade hubs. Requires monitoring but activity appears business-related.',
  'cloud',
  '99999999-9999-9999-9999-999999999999',
  '2024-01-26 11:00:00+00',
  '2024-01-26 11:00:00+00'
)
ON CONFLICT (case_number) DO NOTHING;

-- High Risk Case
INSERT INTO cases (id, case_number, status, customer_name, customer_id, account_number, risk_rating, kyc_details, transaction_data, alert_data, analyst_notes, environment, created_by, created_at, updated_at) VALUES
(
  '10000000-0000-0000-0000-000000000003',
  'SAR-2024-HIGH-003',
  'draft',
  'Mohan Enterprises Pvt Ltd',
  'CUST-2024-3003',
  'ACC-3456789012',
  'high',
  '{"occupation": "Business Owner", "business_nature": "Import/Export", "income_source": "Business Revenue", "expected_activity": "Monthly transactions of ₹5-10 lakhs", "address": "45B, Industrial Area, Bangalore, Karnataka", "nationality": "Indian"}'::jsonb,
  '{"date_from": "2024-01-15", "date_to": "2024-01-21", "total_transactions": 14, "total_credits": 5000000, "total_debits": 4600000, "counterparty_count": 10, "geographic_destinations": ["India", "Singapore", "UAE", "Cayman Islands"], "transaction_details": [{"date": "2024-01-15", "type": "credit", "amount": 450000, "counterparty": "Rajesh Kumar", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-15", "type": "credit", "amount": 380000, "counterparty": "Priya Singh", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-16", "type": "credit", "amount": 520000, "counterparty": "Amit Patel", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-16", "type": "credit", "amount": 410000, "counterparty": "Sunita Sharma", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-17", "type": "credit", "amount": 490000, "counterparty": "Vijay Malhotra", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-17", "type": "credit", "amount": 550000, "counterparty": "Neha Gupta", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-18", "type": "credit", "amount": 470000, "counterparty": "Ravi Verma", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-18", "type": "credit", "amount": 530000, "counterparty": "Kavita Reddy", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-19", "type": "credit", "amount": 420000, "counterparty": "Sanjay Rao", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-19", "type": "credit", "amount": 380000, "counterparty": "Meera Iyer", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-20", "type": "debit", "amount": 2500000, "counterparty": "International Bank Ltd", "destination": "Singapore", "purpose": "Wire Transfer"}, {"date": "2024-01-21", "type": "debit", "amount": 2100000, "counterparty": "Global Finance Corp", "destination": "UAE", "purpose": "Business Payment"}]}'::jsonb,
  '{"alert_type": "High Value Transaction Alert", "alert_date": "2024-01-21", "suspicious_patterns": ["Multiple credits from different sources", "Large international transfers", "Rapid fund movement"], "risk_indicators": ["Structuring behavior", "Pass-through activity", "International transfers"]}'::jsonb,
  'Customer received ₹50 lakhs from 10 different individuals within a week and immediately transferred most funds abroad. Pattern suggests possible money laundering through trade-based mechanisms. Activity significantly exceeds expected business volume.',
  'cloud',
  '99999999-9999-9999-9999-999999999999',
  '2024-01-21 14:00:00+00',
  '2024-01-21 14:00:00+00'
)
ON CONFLICT (case_number) DO NOTHING;

-- Critical Risk Case
INSERT INTO cases (id, case_number, status, customer_name, customer_id, account_number, risk_rating, kyc_details, transaction_data, alert_data, analyst_notes, environment, created_by, created_at, updated_at) VALUES
(
  '10000000-0000-0000-0000-000000000004',
  'SAR-2024-CRIT-004',
  'draft',
  'Sharma Financial Services',
  'CUST-2024-4004',
  'ACC-4567890123',
  'critical',
  '{"occupation": "Financial Consultant", "business_nature": "Financial Advisory", "income_source": "Consulting Fees", "expected_activity": "Monthly transactions of ₹3-7 lakhs", "address": "Tower B-1204, Cyber City, Hyderabad, Telangana", "nationality": "Indian"}'::jsonb,
  '{"date_from": "2024-01-08", "date_to": "2024-01-18", "total_transactions": 23, "total_credits": 8750000, "total_debits": 8500000, "counterparty_count": 18, "geographic_destinations": ["India", "UAE", "Singapore", "Hong Kong", "Cayman Islands", "Switzerland", "Luxembourg"], "transaction_details": [{"date": "2024-01-08", "type": "credit", "amount": 480000, "counterparty": "Deepak Agarwal", "destination": "India", "purpose": "Consulting"}, {"date": "2024-01-08", "type": "credit", "amount": 495000, "counterparty": "Anita Desai", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-09", "type": "credit", "amount": 460000, "counterparty": "Karan Mehta", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-09", "type": "credit", "amount": 510000, "counterparty": "Pooja Nair", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-10", "type": "credit", "amount": 485000, "counterparty": "Rahul Chopra", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-10", "type": "credit", "amount": 470000, "counterparty": "Divya Bhatt", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-11", "type": "debit", "amount": 1200000, "counterparty": "Offshore Trust Ltd", "destination": "Cayman Islands", "purpose": "Investment"}, {"date": "2024-01-11", "type": "credit", "amount": 450000, "counterparty": "Suresh Pillai", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-12", "type": "credit", "amount": 490000, "counterparty": "Maya Krishnan", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-12", "type": "debit", "amount": 1500000, "counterparty": "Swiss Bank Corp", "destination": "Switzerland", "purpose": "Wire Transfer"}, {"date": "2024-01-13", "type": "credit", "amount": 520000, "counterparty": "Anil Joshi", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-13", "type": "credit", "amount": 475000, "counterparty": "Shalini Kapoor", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-14", "type": "credit", "amount": 500000, "counterparty": "Vikram Sethi", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-14", "type": "debit", "amount": 1800000, "counterparty": "Luxembourg Holdings", "destination": "Luxembourg", "purpose": "Business Payment"}, {"date": "2024-01-15", "type": "credit", "amount": 465000, "counterparty": "Rekha Saxena", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-15", "type": "credit", "amount": 510000, "counterparty": "Gopal Menon", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-16", "type": "debit", "amount": 1400000, "counterparty": "Asia Pacific Fund", "destination": "Singapore", "purpose": "Investment"}, {"date": "2024-01-16", "type": "credit", "amount": 480000, "counterparty": "Nisha Bansal", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-17", "type": "credit", "amount": 495000, "counterparty": "Manish Kulkarni", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-17", "type": "debit", "amount": 1300000, "counterparty": "Middle East Finance", "destination": "UAE", "purpose": "Wire Transfer"}, {"date": "2024-01-18", "type": "credit", "amount": 470000, "counterparty": "Anjali Rane", "destination": "India", "purpose": "Payment"}, {"date": "2024-01-18", "type": "credit", "amount": 490000, "counterparty": "Harish Tiwari", "destination": "India", "purpose": "Transfer"}, {"date": "2024-01-18", "type": "debit", "amount": 1300000, "counterparty": "Hong Kong Ventures", "destination": "Hong Kong", "purpose": "Business Payment"}]}'::jsonb,
  '{"alert_type": "Critical Money Laundering Alert", "alert_date": "2024-01-18", "suspicious_patterns": ["Severe structuring patterns", "Complex layering activity", "Multiple tax havens", "Rapid high-value transfers"], "risk_indicators": ["Money laundering", "Tax evasion", "Structuring", "Shell company transactions", "Offshore transfers"]}'::jsonb,
  'CRITICAL ALERT: Customer received ₹87.5 lakhs from 18 different individuals in structured amounts (₹4.5-5.2 lakhs each) within 10 days. Immediately transferred ₹85 lakhs to multiple offshore jurisdictions including tax havens (Cayman Islands, Switzerland, Luxembourg). Pattern strongly indicates layering and integration phases of money laundering. Activity completely inconsistent with stated business nature and expected activity. Immediate escalation recommended.',
  'multi-cloud',
  '99999999-9999-9999-9999-999999999999',
  '2024-01-18 16:00:00+00',
  '2024-01-18 16:00:00+00'
)
ON CONFLICT (case_number) DO NOTHING;
