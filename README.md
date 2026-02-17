# SAR Narrative Generator with Audit Trail

A comprehensive AI-powered web application for bank compliance analysts to automatically generate regulator-ready Suspicious Activity Report (SAR) narratives from transaction alerts and customer data.

## Features

### Core Capabilities

1. **Data Input Module**
   - Customer information and KYC details
   - Account information
   - Transaction data with detailed records
   - Alert information
   - Analyst notes
   - Sample data loader for quick testing

2. **Automated SAR Narrative Generation**
   - Professional regulatory format
   - Subject information summary
   - Account activity analysis
   - Suspicious transaction pattern detection
   - Behavioral analysis
   - Financial crime typology identification
   - Clear, unbiased conclusions

3. **Complete Audit Trail**
   - Full tracking of all actions
   - Data points used in generation
   - Reasoning steps
   - Prompts used for generation
   - Timestamps and user attribution
   - Metadata tracking

4. **Human Review & Approval Workflow**
   - Editable narratives
   - Approve/Reject options
   - Version history tracking
   - Comments and feedback
   - Status management

5. **Risk Assessment & Alerting**
   - Visual risk indicators
   - Pattern detection with severity levels
   - High-priority alerts
   - Risk score calculation
   - Transaction summaries

6. **Visualization Dashboard**
   - Transaction frequency charts
   - Credit vs. Debit trends
   - Counterparty distribution
   - Geographic distribution
   - Interactive visual analytics

7. **Role-Based Access Control**
   - **Analyst**: Generate and edit narratives
   - **Supervisor**: Approve/reject cases
   - **Auditor**: View audit trails
   - Easy role switching for demo purposes

8. **Environment-Aware Analysis**
   - On-premises deployment support
   - Cloud deployment support
   - Multi-cloud deployment support
   - Environment-specific narrative adjustments

9. **Export Functionality**
   - JSON export of narratives
   - Complete case data export
   - Audit trail export capability

## UI Layout

The application features a professional 3-panel layout:

- **Left Panel**: Case input form with data entry and file upload capabilities
- **Center Panel**: Generated SAR narrative with editing and approval controls
- **Right Panel**: Risk indicators, audit trail, and transaction visualizations
- **Top Bar**: Case ID, user role, and case status

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account (optional for database persistence)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser to the provided URL

### Database Setup (Optional)

If you want to persist data using Supabase:

1. Create a Supabase project
2. Run the SQL script in `database-setup.sql` in your Supabase SQL Editor
3. Update your `.env` file with Supabase credentials

## Usage Guide

### Quick Start with Sample Data

1. Launch the application
2. Click "Load Sample Case" in the left panel
3. Review the pre-filled data
4. Click "Generate SAR Narrative"
5. Review the generated narrative, risk indicators, and audit trail

### Creating a New Case

1. Fill in customer information (name, ID, account number)
2. Select risk rating and environment
3. Add KYC details
4. Enter transaction period dates
5. Add individual transactions using "Add Transaction" button
6. Enter alert information
7. Add analyst notes with observations
8. Click "Generate SAR Narrative"

### Reviewing and Editing

1. Review the generated narrative in the center panel
2. Click "Edit" to modify the narrative manually
3. Use "Regenerate" to create a new version
4. View version history using the "Versions" button

### Approval Workflow

1. Switch to "Supervisor" role using the user menu
2. Click "Review" button
3. Add approval comments
4. Click "Approve" or "Reject"

### Viewing Audit Trail

1. Scroll down the right panel to see audit trail
2. Each action shows:
   - Action type
   - Reasoning steps
   - Data points used
   - Timestamp and user information

### Exporting Data

1. Click "Export" button in the narrative panel
2. JSON file will be downloaded with complete case information

## Pattern Detection

The system automatically detects the following suspicious patterns:

- **Large Aggregate Credits**: Unusually large total credit amounts
- **Multiple Counterparties**: Credits from numerous sources
- **International Transfers**: Cross-border fund movements
- **Rapid Transaction Velocity**: High volume in short timeframe
- **Pass-Through Activity**: Quick movement of funds
- **Potential Structuring**: Multiple smaller transactions

## Security Features

- Role-based access control
- Data isolation between cases
- Audit trail for all actions
- Version control for narratives
- Session management

## Sample Test Scenario

The application includes a pre-configured test case:

- **Scenario**: Customer receives ₹50,00,000 from 10 different accounts
- **Time Period**: 7 days
- **Pattern**: Multiple credits followed by international transfers
- **Risk Level**: High
- **Expected Outcome**: System flags structuring and layering patterns

## Technology Stack

- **Frontend**: React with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: Supabase (optional)
- **Build Tool**: Vite

## Project Structure

```
src/
├── components/           # UI components
│   ├── DataInputForm.tsx
│   ├── NarrativeDisplay.tsx
│   ├── AuditTrail.tsx
│   ├── TransactionCharts.tsx
│   └── RiskIndicators.tsx
├── contexts/            # React contexts
│   └── AuthContext.tsx
├── lib/                 # Business logic
│   ├── supabase.ts
│   └── narrativeGenerator.ts
└── App.tsx             # Main application

database-setup.sql      # Database schema
```

## Building for Production

```bash
npm run build
```

The build output will be in the `dist` directory.

## Compliance & Regulatory Notes

This application is designed to assist compliance analysts in generating SAR narratives. The generated narratives should be:

- Reviewed by qualified compliance officers
- Validated against actual transaction data
- Edited as necessary for accuracy
- Approved through proper channels before submission

The system maintains complete audit trails to ensure transparency and regulatory compliance.

## License

This is a demonstration/prototype application for educational purposes.

## Support

For questions or issues, please refer to the documentation or contact your system administrator.
