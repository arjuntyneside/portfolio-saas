'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewPortfolioPage() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    base_currency: 'USD',
    inception_date: new Date().toISOString().split('T')[0],
    initial_value: '',
    benchmark_index: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('organization_id')
        .eq('id', user.id)
        .single();

      if (!profile) throw new Error('Profile not found');

      const { data, error: insertError } = await supabase
        .from('portfolios')
        .insert({
          organization_id: profile.organization_id,
          name: formData.name,
          description: formData.description || null,
          base_currency: formData.base_currency,
          inception_date: formData.inception_date,
          initial_value: parseFloat(formData.initial_value) || 0,
          current_value: parseFloat(formData.initial_value) || 0,
          benchmark_index: formData.benchmark_index || null,
          created_by: user.id,
          is_active: true,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Grant access to creator
      await supabase
        .from('portfolio_access')
        .insert({
          portfolio_id: data.id,
          user_id: user.id,
          can_edit: true,
          can_view: true,
        });

      router.push(`/dashboard/portfolios/${data.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create portfolio');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          href="/dashboard/portfolios"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create New Portfolio</h1>
          <p className="text-gray-600">Set up a new investment portfolio</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Portfolio Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., Growth Portfolio"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Describe the portfolio strategy and objectives..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="base_currency" className="block text-sm font-medium text-gray-700 mb-1">
                Base Currency *
              </label>
              <select
                id="base_currency"
                name="base_currency"
                required
                value={formData.base_currency}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="JPY">JPY</option>
                <option value="CHF">CHF</option>
              </select>
            </div>

            <div>
              <label htmlFor="inception_date" className="block text-sm font-medium text-gray-700 mb-1">
                Inception Date *
              </label>
              <input
                type="date"
                id="inception_date"
                name="inception_date"
                required
                value={formData.inception_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="initial_value" className="block text-sm font-medium text-gray-700 mb-1">
                Initial Value *
              </label>
              <input
                type="number"
                id="initial_value"
                name="initial_value"
                required
                step="0.01"
                min="0"
                value={formData.initial_value}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label htmlFor="benchmark_index" className="block text-sm font-medium text-gray-700 mb-1">
                Benchmark Index
              </label>
              <input
                type="text"
                id="benchmark_index"
                name="benchmark_index"
                value={formData.benchmark_index}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., S&P 500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <Link
              href="/dashboard/portfolios"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Portfolio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
