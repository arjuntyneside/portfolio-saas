import { getUserProfile } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { Plus, Briefcase } from 'lucide-react';
import Link from 'next/link';

export default async function PortfoliosPage() {
  const profile = await getUserProfile();
  const supabase = await createClient();

  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('organization_id', profile!.organization_id)
    .order('created_at', { ascending: false });

  const canCreate = ['admin', 'fund_manager'].includes(profile!.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolios</h1>
          <p className="text-gray-600">Manage and monitor your investment portfolios</p>
        </div>
        {canCreate && (
          <Link
            href="/dashboard/portfolios/new"
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Portfolio
          </Link>
        )}
      </div>

      {portfolios && portfolios.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map((portfolio) => (
            <Link
              key={portfolio.id}
              href={`/dashboard/portfolios/${portfolio.id}`}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="bg-indigo-100 p-2 rounded-lg">
                    <Briefcase className="h-6 w-6 text-indigo-600" />
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  portfolio.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {portfolio.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {portfolio.name}
              </h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {portfolio.description || 'No description'}
              </p>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">Current Value</span>
                  <span className="text-lg font-bold text-gray-900">
                    ${parseFloat(portfolio.current_value || '0').toLocaleString('en-US')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Inception</span>
                  <span className="text-sm text-gray-700">
                    {new Date(portfolio.inception_date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
          <div className="text-center">
            <Briefcase className="mx-auto h-16 w-16 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No portfolios yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              {canCreate
                ? 'Get started by creating your first portfolio.'
                : 'Contact your fund manager to create portfolios.'}
            </p>
            {canCreate && (
              <div className="mt-6">
                <Link
                  href="/dashboard/portfolios/new"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create Portfolio
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
