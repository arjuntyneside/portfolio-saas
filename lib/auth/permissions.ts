import { UserRole } from '@/lib/types/database';

export const ROLE_PERMISSIONS = {
  admin: {
    portfolios: ['create', 'read', 'update', 'delete'],
    users: ['create', 'read', 'update', 'delete'],
    transactions: ['create', 'read', 'update', 'delete'],
    reports: ['create', 'read', 'export'],
    settings: ['read', 'update'],
    billing: ['read', 'update'],
    audit_logs: ['read'],
  },
  fund_manager: {
    portfolios: ['create', 'read', 'update'],
    users: ['read'],
    transactions: ['create', 'read', 'update'],
    reports: ['create', 'read', 'export'],
    settings: ['read'],
    billing: [],
    audit_logs: [],
  },
  analyst: {
    portfolios: ['read'],
    users: ['read'],
    transactions: ['read'],
    reports: ['create', 'read', 'export'],
    settings: ['read'],
    billing: [],
    audit_logs: [],
  },
  viewer: {
    portfolios: ['read'],
    users: [],
    transactions: ['read'],
    reports: ['read'],
    settings: [],
    billing: [],
    audit_logs: [],
  },
};

export function hasPermission(
  role: UserRole,
  resource: keyof typeof ROLE_PERMISSIONS.admin,
  action: string
): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions[resource]?.includes(action) ?? false;
}

export function canEditPortfolio(role: UserRole): boolean {
  return hasPermission(role, 'portfolios', 'update');
}

export function canCreatePortfolio(role: UserRole): boolean {
  return hasPermission(role, 'portfolios', 'create');
}

export function canManageUsers(role: UserRole): boolean {
  return hasPermission(role, 'users', 'update');
}

export function canAccessBilling(role: UserRole): boolean {
  return hasPermission(role, 'billing', 'read');
}

export function canViewAuditLogs(role: UserRole): boolean {
  return hasPermission(role, 'audit_logs', 'read');
}
