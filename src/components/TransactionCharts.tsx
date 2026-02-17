import { BarChart3, TrendingUp, Users, Globe } from 'lucide-react';
import type { TransactionData, TransactionDetail } from '../lib/supabase';

interface TransactionChartsProps {
  transactionData: TransactionData;
}

export function TransactionCharts({ transactionData }: TransactionChartsProps) {
  const transactions = transactionData.transaction_details || [];

  const creditCount = transactions.filter(t => t.type === 'credit').length;
  const debitCount = transactions.filter(t => t.type === 'debit').length;

  const counterpartyData = transactions.reduce((acc, tx) => {
    const name = tx.counterparty || 'Unknown';
    acc[name] = (acc[name] || 0) + tx.amount;
    return acc;
  }, {} as Record<string, number>);

  const geoData = transactions.reduce((acc, tx) => {
    const dest = tx.destination || 'Unknown';
    acc[dest] = (acc[dest] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dailyData = transactions.reduce((acc, tx) => {
    acc[tx.date] = acc[tx.date] || { credits: 0, debits: 0 };
    if (tx.type === 'credit') {
      acc[tx.date].credits += tx.amount;
    } else {
      acc[tx.date].debits += tx.amount;
    }
    return acc;
  }, {} as Record<string, { credits: number; debits: number }>);

  const maxAmount = Math.max(
    ...Object.values(dailyData).flatMap(d => [d.credits, d.debits]),
    1
  );

  const topCounterparties = Object.entries(counterpartyData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  const topGeo = Object.entries(geoData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5" />
          Transaction Analytics
        </h3>

        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-semibold text-gray-900">Transaction Frequency</h4>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-green-50 p-3 rounded">
              <div className="text-green-700 font-medium">Credits</div>
              <div className="text-2xl font-bold text-green-900">{creditCount}</div>
              <div className="text-green-600 text-xs">
                ₹{transactionData.total_credits?.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-red-50 p-3 rounded">
              <div className="text-red-700 font-medium">Debits</div>
              <div className="text-2xl font-bold text-red-900">{debitCount}</div>
              <div className="text-red-600 text-xs">
                ₹{transactionData.total_debits?.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-semibold text-gray-900">Daily Credit vs Debit</h4>
          </div>
          <div className="space-y-2">
            {Object.entries(dailyData).map(([date, data]) => (
              <div key={date} className="space-y-1">
                <div className="text-xs text-gray-600">{date}</div>
                <div className="flex gap-2 items-center">
                  <div className="flex-1">
                    <div className="flex gap-1">
                      <div
                        className="bg-green-500 h-6 rounded flex items-center justify-end px-2 text-white text-xs"
                        style={{ width: `${(data.credits / maxAmount) * 100}%`, minWidth: data.credits > 0 ? '60px' : '0' }}
                      >
                        {data.credits > 0 && `₹${(data.credits / 100000).toFixed(1)}L`}
                      </div>
                      <div
                        className="bg-red-500 h-6 rounded flex items-center justify-end px-2 text-white text-xs"
                        style={{ width: `${(data.debits / maxAmount) * 100}%`, minWidth: data.debits > 0 ? '60px' : '0' }}
                      >
                        {data.debits > 0 && `₹${(data.debits / 100000).toFixed(1)}L`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>Credits</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>Debits</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-semibold text-gray-900">Top Counterparties</h4>
          </div>
          <div className="space-y-2">
            {topCounterparties.map(([name, amount]) => {
              const maxCounterparty = topCounterparties[0][1];
              const percentage = (amount / maxCounterparty) * 100;
              return (
                <div key={name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-700 truncate max-w-[180px]">{name}</span>
                    <span className="text-gray-600">₹{amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-semibold text-gray-900">Geographic Distribution</h4>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {topGeo.map(([location, count]) => (
              <div key={location} className="bg-gray-50 p-2 rounded">
                <div className="text-xs text-gray-600 truncate">{location}</div>
                <div className="text-lg font-bold text-gray-900">{count}</div>
                <div className="text-xs text-gray-500">transactions</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
