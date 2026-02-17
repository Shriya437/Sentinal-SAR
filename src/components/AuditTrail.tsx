import { Clock, User, Database, AlertCircle } from 'lucide-react';
import type { AuditTrail as AuditTrailType, ReasoningStep } from '../lib/supabase';

interface AuditTrailProps {
  auditTrails: AuditTrailType[];
}

export function AuditTrail({ auditTrails }: AuditTrailProps) {
  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
        <Database className="w-5 h-5" />
        Audit Trail
      </h3>

      {auditTrails.length === 0 ? (
        <div className="text-sm text-gray-500 text-center py-8">
          No audit records yet
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {auditTrails.map((trail, idx) => (
            <div key={trail.id || idx} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-sm text-gray-900">{trail.action}</span>
                </div>
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTimestamp(trail.timestamp)}
                </span>
              </div>

              {trail.reasoning && trail.reasoning.length > 0 && (
                <div className="mt-3 space-y-1">
                  <div className="text-xs font-medium text-gray-700">Reasoning Steps:</div>
                  <div className="space-y-1">
                    {trail.reasoning.map((step: ReasoningStep, stepIdx) => (
                      <div key={stepIdx} className="text-xs text-gray-600 pl-4 border-l-2 border-blue-200">
                        <span className="font-medium">Step {step.step}:</span> {step.description}
                        {step.data_reference && (
                          <div className="text-gray-500 mt-0.5">Data: {step.data_reference}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {trail.data_used && Object.keys(trail.data_used).length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Data Points Used:</div>
                  <div className="bg-gray-50 rounded p-2 text-xs">
                    <pre className="whitespace-pre-wrap text-gray-700">
                      {JSON.stringify(trail.data_used, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {trail.prompt_used && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Generation Prompt:</div>
                  <div className="bg-gray-50 rounded p-2 text-xs text-gray-700">
                    {trail.prompt_used}
                  </div>
                </div>
              )}

              {trail.metadata && Object.keys(trail.metadata).length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-700 mb-1">Metadata:</div>
                  <div className="bg-gray-50 rounded p-2 text-xs">
                    <pre className="whitespace-pre-wrap text-gray-700">
                      {JSON.stringify(trail.metadata, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                <User className="w-3 h-3" />
                User ID: {trail.user_id}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
