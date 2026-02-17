import { useState } from 'react';
import { FileText, Edit3, Check, X, RefreshCw, Download, History } from 'lucide-react';
import type { Narrative, UserRole } from '../lib/supabase';

interface NarrativeDisplayProps {
  narrative: Narrative | null;
  caseNumber: string;
  caseStatus: string;
  userRole: UserRole;
  onEdit: (content: string) => void;
  onApprove: (comments: string) => void;
  onReject: (comments: string) => void;
  onRegenerate: () => void;
  onExport: () => void;
  versions: Narrative[];
  onViewVersion: (version: number) => void;
}

export function NarrativeDisplay({
  narrative,
  caseNumber,
  caseStatus,
  userRole,
  onEdit,
  onApprove,
  onReject,
  onRegenerate,
  onExport,
  versions,
  onViewVersion
}: NarrativeDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [showApproval, setShowApproval] = useState(false);
  const [approvalComments, setApprovalComments] = useState('');
  const [showVersions, setShowVersions] = useState(false);

  const handleStartEdit = () => {
    if (narrative) {
      setEditedContent(narrative.content);
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    onEdit(editedContent);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedContent('');
  };

  const handleApprove = () => {
    onApprove(approvalComments);
    setShowApproval(false);
    setApprovalComments('');
  };

  const handleReject = () => {
    onReject(approvalComments);
    setShowApproval(false);
    setApprovalComments('');
  };

  const canEdit = userRole === 'analyst' || userRole === 'supervisor';
  const canApprove = userRole === 'supervisor' && caseStatus === 'pending_review';

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">SAR Narrative</h2>
          {narrative && (
            <span className="text-sm text-gray-500">Version {narrative.version}</span>
          )}
        </div>
        <div className="flex gap-2">
          {versions.length > 1 && (
            <button
              onClick={() => setShowVersions(!showVersions)}
              className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1"
            >
              <History className="w-4 h-4" />
              Versions ({versions.length})
            </button>
          )}
          {narrative && !isEditing && (
            <>
              {canEdit && (
                <>
                  <button
                    onClick={handleStartEdit}
                    className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 flex items-center gap-1"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={onRegenerate}
                    className="px-3 py-1 text-sm bg-green-50 text-green-600 rounded hover:bg-green-100 flex items-center gap-1"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Regenerate
                  </button>
                </>
              )}
              {canApprove && (
                <button
                  onClick={() => setShowApproval(true)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  Review
                </button>
              )}
              <button
                onClick={onExport}
                className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </>
          )}
        </div>
      </div>

      {showVersions && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-sm font-medium text-gray-700 mb-2">Version History</div>
          <div className="space-y-1">
            {versions.map(v => (
              <button
                key={v.id}
                onClick={() => onViewVersion(v.version)}
                className={`w-full text-left px-3 py-2 text-sm rounded ${v.is_current ? 'bg-blue-100 text-blue-900' : 'bg-white hover:bg-gray-100'
                  }`}
              >
                <div className="flex justify-between items-center">
                  <span>Version {v.version}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(v.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {showApproval && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-sm font-medium text-gray-900 mb-2">Review Narrative</div>
          <textarea
            value={approvalComments}
            onChange={(e) => setApprovalComments(e.target.value)}
            placeholder="Add comments (optional)..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm mb-3"
            rows={3}
          />
          <div className="flex gap-2">
            <button
              onClick={handleApprove}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-1 text-sm"
            >
              <Check className="w-4 h-4" />
              Approve
            </button>
            <button
              onClick={handleReject}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-1 text-sm"
            >
              <X className="w-4 h-4" />
              Reject
            </button>
            <button
              onClick={() => setShowApproval(false)}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {!narrative ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No narrative generated yet</p>
              <p className="text-sm mt-1">Complete the case information and click Generate</p>
            </div>
          </div>
        ) : isEditing ? (
          <div className="h-full flex flex-col">
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="flex-1 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-none"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1"
              >
                <Check className="w-4 h-4" />
                Save Changes
              </button>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto bg-white border border-gray-200 rounded-lg p-6">
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap font-serif text-gray-800 leading-relaxed">
                {narrative.content}
              </div>
            </div>
          </div>
        )}
      </div>

      {narrative && !isEditing && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Case Number: <span className="font-medium">{caseNumber}</span></span>
              <span>Generated: {new Date(narrative.created_at).toLocaleString('en-IN')}</span>
            </div>
            <div className="mt-1">
              Status: <span className={`font-medium ${caseStatus === 'approved' ? 'text-green-600' :
                  caseStatus === 'rejected' ? 'text-red-600' :
                    caseStatus === 'pending_review' ? 'text-blue-600' :
                      'text-gray-600'
                }`}>
                {caseStatus.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
