'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

export default function AnalyticsPage() {
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState<string>('');
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedPortfolio) {
      loadHoldings(selectedPortfolio);
    }
  }, [selectedPortfolio]);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('organization_id')
        .eq('id', user.id)
        .single();

      if (!profile) return;

      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('*')
        .eq('organization_id', profile.organization_id)
        .eq('is_active', true);

      if (portfolioData && portfolioData.length > 0) {
        setPortfolios(portfolioData);
        setSelectedPortfolio(portfolioData[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHoldings = async (portfolioId: string) => {
    const { data } = await supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', portfolioId);

    setHoldings(data || []);
  };

  // Calculate asset allocation
  const assetAllocation = holdings.reduce((acc: any[], holding) => {
    const existing = acc.find(item => item.name === holding.asset_class);
    const value = holding.quantity * (holding.current_price || holding.average_cost);

    if (existing) {
      existing.value += value;
    } else {
      acc.push({
        name: holding.asset_class,
        value: value
      });
    }
    return acc;
  }, []);

  // Mock performance data (in real app, this would come from performance_metrics table)
  const performanceData = [
    { date: '2024-01', value: 100000, benchmark: 100000 },
    { date: '2024-02', value: 102500, benchmark: 101500 },
    { date: '2024-03', value: 105200, benchmark: 103200 },
    { date: '2024-04', value: 103800, benchmark: 102800 },
    { date: '2024-05', value: 108400, benchmark: 105400 },
    { date: '2024-06', value: 112300, benchmark: 107200 },
  ];

  const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * (h.current_price || h.average_cost)), 0);
  const totalCost = holdings.reduce((sum, h) => sum + (h.quantity * h.average_cost), 0);
  const unrealizedGain = totalValue - totalCost;
  const returnPercent = totalCost > 0 ? ((unrealizedGain / totalCost) * 100) : 0;

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Analytics</h1>
          <p className="text-gray-600">Detailed performance analysis and insights</p>
        </div>
        <select
          value={selectedPortfolio}
          onChange={(e) => setSelectedPortfolio(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {portfolios.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total Return</span>
            {returnPercent >= 0 ? (
              <TrendingUp className="h-5 w-5 text-green-600" />
            ) : (
              <TrendingDown className="h-5 w-5 text-red-600" />
            )}
          </div>
          <p className={`text-3xl font-bold ${returnPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {returnPercent >= 0 ? '+' : ''}{returnPercent.toFixed(2)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            ${unrealizedGain.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Sharpe Ratio</span>
            <Activity className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">1.85</p>
          <p className="text-sm text-gray-500 mt-1">Risk-adjusted return</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Max Drawdown</span>
            <TrendingDown className="h-5 w-5 text-red-600" />
          </div>
          <p className="text-3xl font-bold text-red-600">-8.2%</p>
          <p className="text-sm text-gray-500 mt-1">Peak to trough</p>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance vs Benchmark</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={performanceData}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorBenchmark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#6366f1"
              fillOpacity={1}
              fill="url(#colorValue)"
              name="Portfolio"
            />
            <Area
              type="monotone"
              dataKey="benchmark"
              stroke="#94a3b8"
              fillOpacity={1}
              fill="url(#colorBenchmark)"
              name="Benchmark"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Asset Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Asset Allocation</h2>
          {assetAllocation.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={assetAllocation}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {assetAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No holdings to display
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Holdings</h2>
          <div className="space-y-4">
            {holdings
              .map(h => ({
                ...h,
                value: h.quantity * (h.current_price || h.average_cost)
              }))
              .sort((a, b) => b.value - a.value)
              .slice(0, 5)
              .map((holding, index) => {
                const percentage = totalValue > 0 ? (holding.value / totalValue) * 100 : 0;
                return (
                  <div key={holding.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-semibold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{holding.symbol}</p>
                        <p className="text-sm text-gray-500">{holding.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        ${holding.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-sm text-gray-500">{percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                );
              })}
            {holdings.length === 0 && (
              <p className="text-center py-8 text-gray-500">No holdings yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
