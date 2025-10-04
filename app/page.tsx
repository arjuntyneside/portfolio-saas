import Link from 'next/link';
import { ArrowRight, TrendingUp, Shield, Users, BarChart3, Lock, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="container mx-auto px-6 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-8 w-8 text-indigo-600" />
            <span className="text-2xl font-bold text-gray-900">Portfolio Pro</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Portfolio Management<br />
          <span className="text-indigo-600">Built for Fund Managers</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
          Professional-grade portfolio analytics platform with real-time tracking,
          performance metrics, and comprehensive reporting. Designed for teams.
        </p>
        <div className="flex items-center justify-center space-x-4">
          <Link
            href="/signup"
            className="flex items-center px-8 py-4 text-lg font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg"
          >
            Start Free Trial
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 text-lg font-medium text-gray-700 bg-white rounded-xl hover:bg-gray-50 transition-colors shadow-lg"
          >
            View Demo
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Everything you need to manage portfolios
          </h2>
          <p className="text-lg text-gray-600">
            Powerful features designed for professional fund managers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<TrendingUp className="h-8 w-8 text-indigo-600" />}
            title="Performance Analytics"
            description="Track returns, Sharpe ratio, volatility, and drawdowns with beautiful charts and real-time calculations."
          />
          <FeatureCard
            icon={<Users className="h-8 w-8 text-indigo-600" />}
            title="Role-Based Access"
            description="Admin, Fund Manager, Analyst, and Viewer roles with granular permissions for team collaboration."
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-indigo-600" />}
            title="Portfolio Management"
            description="Create and manage multiple portfolios with holdings tracking and transaction management."
          />
          <FeatureCard
            icon={<Shield className="h-8 w-8 text-indigo-600" />}
            title="Multi-Tenancy"
            description="Organization-level data isolation ensures your data stays private and secure."
          />
          <FeatureCard
            icon={<Lock className="h-8 w-8 text-indigo-600" />}
            title="Audit Logs"
            description="Complete audit trail of all actions for compliance and accountability."
          />
          <FeatureCard
            icon={<Zap className="h-8 w-8 text-indigo-600" />}
            title="Real-Time Updates"
            description="Live portfolio valuations and performance metrics updated in real-time."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to get started?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join fund managers already using Portfolio Pro
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center px-8 py-4 text-lg font-medium text-indigo-600 bg-white rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
          >
            Start Your Free Trial
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-12 border-t border-gray-200">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <BarChart3 className="h-6 w-6 text-indigo-600" />
            <span className="text-lg font-semibold text-gray-900">Portfolio Pro</span>
          </div>
          <p className="text-gray-600 text-sm">
            © 2024 Portfolio Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
