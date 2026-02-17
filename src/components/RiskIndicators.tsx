import { AlertTriangle, Shield, TrendingUp } from 'lucide-react';
import type { Case } from '../lib/supabase';
import { PatternDetection } from '../lib/narrativeGenerator';

interface RiskIndicatorsProps {
  caseData: Case;
  patterns: PatternDetection[];
}

export function RiskIndicators({ caseData, patterns }: RiskIndicatorsProps) {
  const getRiskColor = (rating: string) => {
    switch (rating) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const highSeverityPatterns = patterns.filter(p => p.severity === 'high' || p.severity === 'critical');
  const overallRiskScore = patterns.reduce((score, p) => {
    const weights = { critical: 4, high: 3, medium: 2, low: 1 };
    return score + weights[p.severity];
  }, 0);

  const maxScore = patterns.length * 4;
  const riskPercentage = maxScore > 0 ? (overallRiskScore / maxScore) * 100 : 0;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
        <Shield className="w-5 h-5" />
        Risk Assessment
      </h3>

      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <span className="font-semibold text-gray-900">Customer Risk Rating</span>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(caseData.risk_rating)}`}>
            {caseData.risk_rating.toUpperCase()}
          </span>
        </div>
        <div className="text-sm text-gray-600 mt-2">
          Account: {caseData.account_number}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-gray-900">Risk Score</span>
        </div>
        <div className="mb-2">
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className={`h-4 rounded-full ${riskPercentage > 75 ? 'bg-red-600' : riskPercentage > 50 ? 'bg-orange-500' : riskPercentage > 25 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${riskPercentage}%` }}
            />
          </div>
        </div>
        <div className="text-sm text-gray-600">
          Overall Risk: {riskPercentage.toFixed(0)}% ({overallRiskScore}/{maxScore} points)
        </div>
      </div>

      {patterns.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <h4 className="font-semibold text-gray-900 mb-3 text-sm">Detected Patterns</h4>
          <div className="space-y-2">
            {patterns.map((pattern, idx) => (
              <div key={idx} className="border-l-4 pl-3 py-2 bg-gray-50 rounded-r" style={{ borderColor: getSeverityColor(pattern.severity).replace('bg-', '') }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">{pattern.pattern}</div>
                    <div className="text-xs text-gray-600 mt-1">{pattern.description}</div>
                  </div>
                  <span className={`px-2 py-0.5 ${getSeverityColor(pattern.severity)} text-white text-xs rounded whitespace-nowrap`}>
                    {pattern.severity.toUpperCase()}
                  </span>
                </div>
                {pattern.matched_data.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    {pattern.matched_data.join(' • ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {highSeverityPatterns.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="font-semibold text-red-900">High Priority Alerts</span>
          </div>
          <div className="text-sm text-red-800">
            {highSeverityPatterns.length} high-severity pattern(s) detected requiring immediate attention
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="text-xs font-medium text-blue-900 mb-1">Transaction Summary</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-blue-700">Total Transactions:</span>
            <span className="font-semibold text-blue-900 ml-1">
              {caseData.transaction_data.total_transactions || 0}
            </span>
          </div>
          <div>
            <span className="text-blue-700">Counterparties:</span>
            <span className="font-semibold text-blue-900 ml-1">
              {caseData.transaction_data.counterparty_count || 0}
            </span>
          </div>
          <div>
            <span className="text-blue-700">Total Credits:</span>
            <span className="font-semibold text-blue-900 ml-1">
              ₹{caseData.transaction_data.total_credits?.toLocaleString('en-IN') || 0}
            </span>
          </div>
          <div>
            <span className="text-blue-700">Total Debits:</span>
            <span className="font-semibold text-blue-900 ml-1">
              ₹{caseData.transaction_data.total_debits?.toLocaleString('en-IN') || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
