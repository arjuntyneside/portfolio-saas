import { getUserProfile } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { TrendingUp, TrendingDown, DollarSign, Briefcase } from 'lucide-react';

export default async function DashboardPage() {
  const profile = await getUserProfile();
  const supabase = await createClient();

  // Fetch portfolio statistics
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('organization_id', profile!.organization_id)
    .eq('is_active', true);

  const totalPortfolios = portfolios?.length || 0;
  const totalValue = portfolios?.reduce((sum, p) => sum + parseFloat(p.current_value || '0'), 0) || 0;

  // Fetch recent transactions
  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select(`
      *,
      portfolios(name)
    `)
    .order('transaction_date', { ascending: false })
    .limit(5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your portfolio performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Portfolios"
          value={totalPortfolios}
          icon={Briefcase}
          color="blue"
        />
        <StatCard
          title="Total Value"
          value={`$${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="Today's Change"
          value="+2.4%"
          icon={TrendingUp}
          color="green"
          trend="up"
        />
        <StatCard
          title="Active Holdings"
          value="0"
          icon={Briefcase}
          color="purple"
        />
      </div>

      {/* Portfolios Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Portfolios</h2>
        {portfolios && portfolios.length > 0 ? (
          <div className="space-y-3">
            {portfolios.map((portfolio) => (
              <div
                key={portfolio.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div>
                  <h3 className="font-medium text-gray-900">{portfolio.name}</h3>
                  <p className="text-sm text-gray-600">{portfolio.description || 'No description'}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${parseFloat(portfolio.current_value || '0').toLocaleString('en-US')}
                  </p>
                  <p className="text-sm text-gray-500">{portfolio.base_currency}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No portfolios</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new portfolio.</p>
            <div className="mt-6">
              <a
                href="/dashboard/portfolios/new"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Create Portfolio
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h2>
        {recentTransactions && recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Symbol</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(transaction.transaction_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.transaction_type === 'buy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {transaction.transaction_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{transaction.symbol}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{transaction.quantity}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      ${parseFloat(transaction.total_amount).toLocaleString('en-US')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">No transactions yet</p>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  trend
}: {
  title: string;
  value: string | number;
  icon: any;
  color: string;
  trend?: 'up' | 'down';
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    red: 'bg-red-100 text-red-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          {trend === 'up' ? (
            <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
          )}
          <span className={trend === 'up' ? 'text-green-600' : 'text-red-600'}>
            vs. yesterday
          </span>
        </div>
      )}
    </div>
  );
}
