import { useState } from 'react';
import { Shield, User, ChevronDown } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataInputForm } from './components/DataInputForm';
import { NarrativeDisplay } from './components/NarrativeDisplay';
import { AuditTrail } from './components/AuditTrail';
import { TransactionCharts } from './components/TransactionCharts';
import { RiskIndicators } from './components/RiskIndicators';
import { narrativeGenerator, PatternDetection } from './lib/narrativeGenerator';
import type { Case, Narrative, AuditTrail as AuditTrailType, UserRole } from './lib/supabase';

function AppContent() {
  const { user, switchRole } = useAuth();
  const [currentCase, setCurrentCase] = useState<Case | null>(null);
  const [narratives, setNarratives] = useState<Narrative[]>([]);
  const [currentNarrative, setCurrentNarrative] = useState<Narrative | null>(null);
  const [auditTrails, setAuditTrails] = useState<AuditTrailType[]>([]);
  const [patterns, setPatterns] = useState<PatternDetection[]>([]);
  const [caseNumber, setCaseNumber] = useState('SAR-2024-001');
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const generateCaseNumber = () => {
    const timestamp = Date.now();
    return `SAR-2024-${String(timestamp).slice(-6)}`;
  };

  const addAuditTrail = (
    action: string,
    dataUsed: Record<string, any>,
    reasoning: any[],
    promptUsed?: string,
    narrativeId?: string
  ) => {
    const trail: AuditTrailType = {
      id: `audit-${Date.now()}-${Math.random()}`,
      case_id: currentCase?.id || '',
      narrative_id: narrativeId,
      action,
      data_used: dataUsed,
      reasoning,
      prompt_used: promptUsed,
      user_id: user?.id || '',
      timestamp: new Date().toISOString(),
      metadata: {
        user_name: user?.full_name,
        user_role: user?.role
      }
    };
    setAuditTrails(prev => [trail, ...prev]);
  };

  const handleGenerateNarrative = (caseData: Partial<Case>) => {
    const newCaseNumber = generateCaseNumber();
    const fullCase: Case = {
      id: `case-${Date.now()}`,
      case_number: newCaseNumber,
      status: 'draft',
      customer_name: caseData.customer_name || '',
      customer_id: caseData.customer_id || '',
      account_number: caseData.account_number || '',
      risk_rating: caseData.risk_rating || 'medium',
      kyc_details: caseData.kyc_details || {},
      transaction_data: caseData.transaction_data || {},
      alert_data: caseData.alert_data || {},
      analyst_notes: caseData.analyst_notes || '',
      environment: caseData.environment || 'on-premises',
      created_by: user?.id || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setCurrentCase(fullCase);
    setCaseNumber(newCaseNumber);

    addAuditTrail(
      'Case Created',
      {
        case_number: newCaseNumber,
        customer: fullCase.customer_name,
        account: fullCase.account_number
      },
      [
        { step: 1, description: 'New case initialized', data_reference: newCaseNumber },
        { step: 2, description: 'Case data validated', data_reference: 'All required fields present' }
      ]
    );

    const result = narrativeGenerator.generate(fullCase);

    const detectedPatterns = result.patterns_detected.map((patternName, idx) => {
      const severityMap: Record<string, 'low' | 'medium' | 'high' | 'critical'> = {
        'Large Aggregate Credits': 'high',
        'Multiple Counterparties': 'high',
        'International Transfers': 'medium',
        'Rapid Transaction Velocity': 'high',
        'Pass-Through Activity': 'high',
        'Potential Structuring': 'high'
      };

      return {
        pattern: patternName,
        severity: severityMap[patternName] || 'medium',
        description: result.reasoning[idx + 3]?.description || patternName,
        matched_data: [result.reasoning[idx + 3]?.data_reference || '']
      };
    }) as PatternDetection[];

    setPatterns(detectedPatterns);

    const narrative: Narrative = {
      id: `narrative-${Date.now()}`,
      case_id: fullCase.id,
      version: 1,
      content: result.narrative,
      data_points_used: result.data_points_used,
      patterns_detected: result.patterns_detected,
      reasoning: result.reasoning,
      prompt_used: result.prompt_used,
      is_current: true,
      created_by: user?.id || '',
      created_at: new Date().toISOString()
    };

    setNarratives([narrative]);
    setCurrentNarrative(narrative);

    addAuditTrail(
      'Narrative Generated',
      result.data_points_used,
      result.reasoning,
      result.prompt_used,
      narrative.id
    );
  };

  const handleEditNarrative = (content: string) => {
    if (!currentNarrative || !currentCase) return;

    const newVersion = narratives.length + 1;
    const editedNarrative: Narrative = {
      ...currentNarrative,
      id: `narrative-${Date.now()}`,
      version: newVersion,
      content,
      created_at: new Date().toISOString()
    };

    const updatedNarratives = narratives.map(n => ({ ...n, is_current: false }));
    setNarratives([...updatedNarratives, editedNarrative]);
    setCurrentNarrative(editedNarrative);

    addAuditTrail(
      'Narrative Edited',
      { version: newVersion, changes: 'Manual edits applied' },
      [
        { step: 1, description: 'Narrative edited by user', data_reference: `Version ${newVersion}` },
        { step: 2, description: 'Changes saved', data_reference: 'Content updated' }
      ],
      undefined,
      editedNarrative.id
    );
  };

  const handleApprove = (comments: string) => {
    if (!currentCase) return;

    setCurrentCase({ ...currentCase, status: 'approved' });

    addAuditTrail(
      'Case Approved',
      { comments, approved_by: user?.full_name },
      [
        { step: 1, description: 'Supervisor reviewed narrative', data_reference: user?.full_name || '' },
        { step: 2, description: 'Case approved for submission', data_reference: 'Status: Approved' }
      ]
    );
  };

  const handleReject = (comments: string) => {
    if (!currentCase) return;

    setCurrentCase({ ...currentCase, status: 'rejected' });

    addAuditTrail(
      'Case Rejected',
      { comments, rejected_by: user?.full_name },
      [
        { step: 1, description: 'Supervisor reviewed narrative', data_reference: user?.full_name || '' },
        { step: 2, description: 'Case rejected', data_reference: comments || 'Requires revision' }
      ]
    );
  };

  const handleRegenerate = () => {
    if (!currentCase) return;

    const result = narrativeGenerator.generate(currentCase);
    const newVersion = narratives.length + 1;

    const narrative: Narrative = {
      id: `narrative-${Date.now()}`,
      case_id: currentCase.id,
      version: newVersion,
      content: result.narrative,
      data_points_used: result.data_points_used,
      patterns_detected: result.patterns_detected,
      reasoning: result.reasoning,
      prompt_used: result.prompt_used,
      is_current: true,
      created_by: user?.id || '',
      created_at: new Date().toISOString()
    };

    const updatedNarratives = narratives.map(n => ({ ...n, is_current: false }));
    setNarratives([...updatedNarratives, narrative]);
    setCurrentNarrative(narrative);

    addAuditTrail(
      'Narrative Regenerated',
      result.data_points_used,
      result.reasoning,
      result.prompt_used,
      narrative.id
    );
  };

  const handleExport = () => {
    if (!currentNarrative || !currentCase) return;

    const exportData = {
      case_number: caseNumber,
      customer: currentCase.customer_name,
      narrative: currentNarrative.content,
      version: currentNarrative.version,
      status: currentCase.status,
      generated_at: currentNarrative.created_at,
      patterns: currentNarrative.patterns_detected,
      data_points: currentNarrative.data_points_used
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${caseNumber}-SAR-Narrative.json`;
    a.click();
    URL.revokeObjectURL(url);

    addAuditTrail(
      'Narrative Exported',
      { format: 'JSON', case_number: caseNumber },
      [
        { step: 1, description: 'Export requested', data_reference: user?.full_name || '' },
        { step: 2, description: 'File generated', data_reference: `${caseNumber}-SAR-Narrative.json` }
      ]
    );
  };

  const handleViewVersion = (version: number) => {
    const narrative = narratives.find(n => n.version === version);
    if (narrative) {
      setCurrentNarrative(narrative);
    }
  };

  const handleRoleSwitch = (role: UserRole) => {
    switchRole(role);
    setShowRoleMenu(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">SAR Narrative Generator</h1>
              <p className="text-sm text-blue-100">Compliance Intelligence System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {currentCase && (
              <div className="text-right">
                <div className="text-sm text-blue-100">Case Number</div>
                <div className="font-semibold">{caseNumber}</div>
              </div>
            )}
            {currentCase && (
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(currentCase.status)}`}>
                {currentCase.status.replace('_', ' ').toUpperCase()}
              </div>
            )}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2 bg-blue-800 px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors"
              >
                <User className="w-5 h-5" />
                <div className="text-left">
                  <div className="text-sm font-medium">{user?.full_name}</div>
                  <div className="text-xs text-blue-200">{user?.role.toUpperCase()}</div>
                </div>
                <ChevronDown className="w-4 h-4" />
              </button>
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50">
                  <div className="px-3 py-2 text-xs text-gray-500 border-b">Switch Role</div>
                  <button
                    onClick={() => handleRoleSwitch('analyst')}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-900 text-sm"
                  >
                    Analyst
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('supervisor')}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-900 text-sm"
                  >
                    Supervisor
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('auditor')}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-900 text-sm"
                  >
                    Auditor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-96 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-6">
            <DataInputForm
              onSubmit={handleGenerateNarrative}
              initialData={currentCase || undefined}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <NarrativeDisplay
            narrative={currentNarrative}
            caseNumber={caseNumber}
            caseStatus={currentCase?.status || 'draft'}
            userRole={user?.role || 'analyst'}
            onEdit={handleEditNarrative}
            onApprove={handleApprove}
            onReject={handleReject}
            onRegenerate={handleRegenerate}
            onExport={handleExport}
            versions={narratives}
            onViewVersion={handleViewVersion}
          />
        </div>

        <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-6 space-y-6">
            {currentCase && patterns.length > 0 && (
              <RiskIndicators caseData={currentCase} patterns={patterns} />
            )}

            {currentCase && currentCase.transaction_data.transaction_details && (
              <TransactionCharts transactionData={currentCase.transaction_data} />
            )}

            <AuditTrail auditTrails={auditTrails} />
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
