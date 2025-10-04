import { getUserProfile } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { ArrowLeft, TrendingUp, DollarSign, Calendar, Edit } from 'lucide-react';
import Link from 'next/link';

export default async function PortfolioDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await getUserProfile();
  const supabase = await createClient();

  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!portfolio) {
    notFound();
  }

  // Fetch holdings
  const { data: holdings } = await supabase
    .from('holdings')
    .select('*')
    .eq('portfolio_id', params.id)
    .order('name', { ascending: true });

  // Fetch recent transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('portfolio_id', params.id)
    .order('transaction_date', { ascending: false })
    .limit(10);

  const totalHoldings = holdings?.reduce((sum, h) => sum + (h.quantity * (h.current_price || h.average_cost)), 0) || 0;
  const totalCost = holdings?.reduce((sum, h) => sum + (h.quantity * h.average_cost), 0) || 0;
  const unrealizedGain = totalHoldings - totalCost;
  const returnPercent = totalCost > 0 ? ((unrealizedGain / totalCost) * 100) : 0;

  const canEdit = ['admin', 'fund_manager'].includes(profile!.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/dashboard/portfolios"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{portfolio.name}</h1>
            <p className="text-gray-600">{portfolio.description || 'No description'}</p>
          </div>
        </div>
        {canEdit && (
          <Link
            href={`/dashboard/portfolios/${params.id}/edit`}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
        )}
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Current Value</span>
            <DollarSign className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${totalHoldings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-500 mt-1">{portfolio.base_currency}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total Return</span>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <p className={`text-2xl font-bold ${unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {returnPercent >= 0 ? '+' : ''}{returnPercent.toFixed(2)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ${unrealizedGain.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Holdings</span>
            <Calendar className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{holdings?.length || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Active positions</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Inception</span>
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {new Date(portfolio.inception_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </p>
          <p className="text-xs text-gray-500 mt-1">Start date</p>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Holdings</h2>
            {canEdit && (
              <Link
                href={`/dashboard/portfolios/${params.id}/holdings/new`}
                className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Add Holding
              </Link>
            )}
          </div>
        </div>
        {holdings && holdings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Symbol</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Cost</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Market Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gain/Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {holdings.map((holding) => {
                  const currentPrice = holding.current_price || holding.average_cost;
                  const marketValue = holding.quantity * currentPrice;
                  const costBasis = holding.quantity * holding.average_cost;
                  const gainLoss = marketValue - costBasis;
                  const gainLossPercent = (gainLoss / costBasis) * 100;

                  return (
                    <tr key={holding.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{holding.symbol}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{holding.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{holding.quantity}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">${holding.average_cost.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">${currentPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">${marketValue.toFixed(2)}</td>
                      <td className={`px-6 py-4 text-sm font-medium ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {gainLoss >= 0 ? '+' : ''}${gainLoss.toFixed(2)}
                        <span className="text-xs ml-1">({gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%)</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-500">No holdings yet. Add your first holding to get started.</p>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
        </div>
        {transactions && transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Symbol</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {new Date(transaction.transaction_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.transaction_type === 'buy'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {transaction.transaction_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{transaction.symbol}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{transaction.quantity}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">${transaction.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">${transaction.total_amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-500">No transactions yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
