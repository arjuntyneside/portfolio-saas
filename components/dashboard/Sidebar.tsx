'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  DollarSign,
  Users,
  Settings,
  FileText,
  Bell,
  Shield
} from 'lucide-react';
import { UserRole } from '@/lib/types/database';

interface SidebarProps {
  userRole: UserRole;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'fund_manager', 'analyst', 'viewer'] },
  { name: 'Portfolios', href: '/dashboard/portfolios', icon: Briefcase, roles: ['admin', 'fund_manager', 'analyst', 'viewer'] },
  { name: 'Analytics', href: '/dashboard/analytics', icon: TrendingUp, roles: ['admin', 'fund_manager', 'analyst', 'viewer'] },
  { name: 'Transactions', href: '/dashboard/transactions', icon: DollarSign, roles: ['admin', 'fund_manager', 'analyst'] },
  { name: 'Reports', href: '/dashboard/reports', icon: FileText, roles: ['admin', 'fund_manager', 'analyst'] },
  { name: 'Team', href: '/dashboard/team', icon: Users, roles: ['admin', 'fund_manager'] },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell, roles: ['admin', 'fund_manager', 'analyst', 'viewer'] },
  { name: 'Admin', href: '/dashboard/admin', icon: Shield, roles: ['admin'] },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['admin', 'fund_manager', 'analyst', 'viewer'] },
];

export default function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  const filteredNav = navigation.filter(item => item.roles.includes(userRole));

  return (
    <div className="flex flex-col w-64 bg-gray-900 h-screen fixed left-0 top-0">
      <div className="flex items-center justify-center h-16 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white">Portfolio Pro</h1>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {filteredNav.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${isActive
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
