import { useState, useEffect } from 'react';
import { Plus, Trash2, FolderOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Case, Environment, RiskRating, TransactionDetail } from '../lib/supabase';

interface DataInputFormProps {
  onSubmit: (caseData: Partial<Case>) => void;
  initialData?: Partial<Case>;
}

export function DataInputForm({ onSubmit, initialData }: DataInputFormProps) {
  const [formData, setFormData] = useState<Partial<Case>>(initialData || {
    customer_name: '',
    customer_id: '',
    account_number: '',
    risk_rating: 'medium' as RiskRating,
    environment: 'on-premises' as Environment,
    kyc_details: {},
    transaction_data: {
      transaction_details: []
    },
    alert_data: {},
    analyst_notes: ''
  });

  const [transactions, setTransactions] = useState<TransactionDetail[]>(
    initialData?.transaction_data?.transaction_details || []
  );

  const [preloadedCases, setPreloadedCases] = useState<Case[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [isLoadingCases, setIsLoadingCases] = useState(false);

  useEffect(() => {
    fetchPreloadedCases();
  }, []);

  const fetchPreloadedCases = async () => {
    setIsLoadingCases(true);
    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .in('case_number', ['SAR-2024-LOW-001', 'SAR-2024-MED-002', 'SAR-2024-HIGH-003', 'SAR-2024-CRIT-004'])
        .order('risk_rating', { ascending: true });

      if (error) throw error;
      if (data) {
        setPreloadedCases(data);
      }
    } catch (error) {
      console.error('Error fetching preloaded cases:', error);
    } finally {
      setIsLoadingCases(false);
    }
  };

  const loadSelectedCase = (caseId: string) => {
    const selectedCase = preloadedCases.find(c => c.id === caseId);
    if (!selectedCase) return;

    setFormData({
      customer_name: selectedCase.customer_name,
      customer_id: selectedCase.customer_id,
      account_number: selectedCase.account_number,
      risk_rating: selectedCase.risk_rating,
      environment: selectedCase.environment,
      kyc_details: selectedCase.kyc_details,
      transaction_data: {
        date_from: selectedCase.transaction_data.date_from,
        date_to: selectedCase.transaction_data.date_to
      },
      alert_data: selectedCase.alert_data,
      analyst_notes: selectedCase.analyst_notes
    });

    setTransactions(selectedCase.transaction_data.transaction_details || []);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleKYCChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      kyc_details: {
        ...prev.kyc_details,
        [field]: value
      }
    }));
  };

  const handleTransactionDataChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      transaction_data: {
        ...prev.transaction_data,
        [field]: value
      }
    }));
  };

  const handleAlertDataChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      alert_data: {
        ...prev.alert_data,
        [field]: value
      }
    }));
  };

  const addTransaction = () => {
    const newTx: TransactionDetail = {
      date: new Date().toISOString().split('T')[0],
      type: 'credit',
      amount: 0,
      counterparty: '',
      destination: '',
      purpose: ''
    };
    setTransactions([...transactions, newTx]);
  };

  const removeTransaction = (index: number) => {
    setTransactions(transactions.filter((_, i) => i !== index));
  };

  const updateTransaction = (index: number, field: keyof TransactionDetail, value: any) => {
    const updated = [...transactions];
    updated[index] = { ...updated[index], [field]: value };
    setTransactions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const totalCredits = transactions
      .filter(t => t.type === 'credit')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebits = transactions
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);

    const counterparties = new Set(transactions.map(t => t.counterparty).filter(Boolean));
    const destinations = new Set(transactions.map(t => t.destination).filter(Boolean));

    const finalData = {
      ...formData,
      transaction_data: {
        ...formData.transaction_data,
        total_transactions: transactions.length,
        total_credits: totalCredits,
        total_debits: totalDebits,
        counterparty_count: counterparties.size,
        geographic_destinations: Array.from(destinations),
        transaction_details: transactions
      }
    };

    onSubmit(finalData);
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Case Information</h2>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <label className="block text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            Load Preloaded Case
          </label>
          <select
            value={selectedCaseId}
            onChange={(e) => {
              setSelectedCaseId(e.target.value);
              if (e.target.value) {
                loadSelectedCase(e.target.value);
              }
            }}
            className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            disabled={isLoadingCases}
          >
            <option value="">Select a sample case...</option>
            {preloadedCases.map((caseItem) => (
              <option key={caseItem.id} value={caseItem.id}>
                {caseItem.customer_name} - {caseItem.risk_rating.toUpperCase()} Risk
              </option>
            ))}
          </select>
          {isLoadingCases && (
            <p className="text-xs text-blue-600 mt-1">Loading cases...</p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
          <input
            type="text"
            value={formData.customer_name || ''}
            onChange={(e) => handleInputChange('customer_name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Customer ID</label>
            <input
              type="text"
              value={formData.customer_id || ''}
              onChange={(e) => handleInputChange('customer_id', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
            <input
              type="text"
              value={formData.account_number || ''}
              onChange={(e) => handleInputChange('account_number', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Risk Rating</label>
            <select
              value={formData.risk_rating || 'medium'}
              onChange={(e) => handleInputChange('risk_rating', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Environment</label>
            <select
              value={formData.environment || 'on-premises'}
              onChange={(e) => handleInputChange('environment', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="on-premises">On-Premises</option>
              <option value="cloud">Cloud</option>
              <option value="multi-cloud">Multi-Cloud</option>
            </select>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="text-md font-medium text-gray-900 mb-3">KYC Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
              <input
                type="text"
                value={formData.kyc_details?.occupation || ''}
                onChange={(e) => handleKYCChange('occupation', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business Nature</label>
              <input
                type="text"
                value={formData.kyc_details?.business_nature || ''}
                onChange={(e) => handleKYCChange('business_nature', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Income Source</label>
              <input
                type="text"
                value={formData.kyc_details?.income_source || ''}
                onChange={(e) => handleKYCChange('income_source', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Activity</label>
              <input
                type="text"
                value={formData.kyc_details?.expected_activity || ''}
                onChange={(e) => handleKYCChange('expected_activity', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="text-md font-medium text-gray-900 mb-3">Transaction Period</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
              <input
                type="date"
                value={formData.transaction_data?.date_from || ''}
                onChange={(e) => handleTransactionDataChange('date_from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
              <input
                type="date"
                value={formData.transaction_data?.date_to || ''}
                onChange={(e) => handleTransactionDataChange('date_to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-md font-medium text-gray-900">Transactions</h3>
            <button
              type="button"
              onClick={addTransaction}
              className="flex items-center gap-1 text-sm px-3 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100"
            >
              <Plus className="w-4 h-4" /> Add Transaction
            </button>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {transactions.map((tx, idx) => (
              <div key={idx} className="flex gap-2 items-start p-2 bg-gray-50 rounded">
                <input
                  type="date"
                  value={tx.date}
                  onChange={(e) => updateTransaction(idx, 'date', e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                />
                <select
                  value={tx.type}
                  onChange={(e) => updateTransaction(idx, 'type', e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  <option value="credit">Credit</option>
                  <option value="debit">Debit</option>
                </select>
                <input
                  type="number"
                  value={tx.amount}
                  onChange={(e) => updateTransaction(idx, 'amount', Number(e.target.value))}
                  placeholder="Amount"
                  className="px-2 py-1 border border-gray-300 rounded text-sm w-24"
                />
                <input
                  type="text"
                  value={tx.counterparty}
                  onChange={(e) => updateTransaction(idx, 'counterparty', e.target.value)}
                  placeholder="Counterparty"
                  className="px-2 py-1 border border-gray-300 rounded text-sm flex-1"
                />
                <input
                  type="text"
                  value={tx.destination || ''}
                  onChange={(e) => updateTransaction(idx, 'destination', e.target.value)}
                  placeholder="Destination"
                  className="px-2 py-1 border border-gray-300 rounded text-sm w-24"
                />
                <button
                  type="button"
                  onClick={() => removeTransaction(idx)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="text-md font-medium text-gray-900 mb-3">Alert Information</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alert Type</label>
              <input
                type="text"
                value={formData.alert_data?.alert_type || ''}
                onChange={(e) => handleAlertDataChange('alert_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Analyst Notes</label>
          <textarea
            value={formData.analyst_notes || ''}
            onChange={(e) => handleInputChange('analyst_notes', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter investigation findings and observations..."
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Generate SAR Narrative
      </button>
    </form>
  );
}
