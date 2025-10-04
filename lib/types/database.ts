export type UserRole = 'admin' | 'fund_manager' | 'analyst' | 'viewer';
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing';
export type TransactionType = 'buy' | 'sell' | 'dividend' | 'split' | 'transfer_in' | 'transfer_out';
export type AssetClass = 'equity' | 'fixed_income' | 'commodity' | 'currency' | 'alternative' | 'cash';

export interface Organization {
  id: string;
  name: string;
  subscription_status: SubscriptionStatus;
  subscription_tier: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  trial_ends_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  organization_id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  avatar_url?: string;
  phone?: string;
  is_active: boolean;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Portfolio {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  base_currency: string;
  inception_date: string;
  initial_value: number;
  current_value: number;
  created_by?: string;
  is_active: boolean;
  benchmark_index?: string;
  created_at: string;
  updated_at: string;
}

export interface PortfolioAccess {
  id: string;
  portfolio_id: string;
  user_id: string;
  can_edit: boolean;
  can_view: boolean;
  created_at: string;
}

export interface Holding {
  id: string;
  portfolio_id: string;
  symbol: string;
  name: string;
  asset_class: AssetClass;
  quantity: number;
  average_cost: number;
  current_price?: number;
  currency: string;
  sector?: string;
  country?: string;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  portfolio_id: string;
  holding_id?: string;
  transaction_type: TransactionType;
  symbol: string;
  quantity: number;
  price: number;
  total_amount: number;
  fees: number;
  currency: string;
  transaction_date: string;
  settlement_date?: string;
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PerformanceMetric {
  id: string;
  portfolio_id: string;
  metric_date: string;
  total_value: number;
  daily_return?: number;
  cumulative_return?: number;
  benchmark_return?: number;
  volatility?: number;
  sharpe_ratio?: number;
  max_drawdown?: number;
  created_at: string;
}

export interface AssetAllocation {
  id: string;
  portfolio_id: string;
  snapshot_date: string;
  asset_class: AssetClass;
  allocation_percentage: number;
  value: number;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  organization_id?: string;
  user_id?: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  details?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}
