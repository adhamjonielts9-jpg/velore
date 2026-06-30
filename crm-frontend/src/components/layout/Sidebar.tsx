import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, TrendingUp, CheckSquare,
  Calendar, BarChart2, Shield, Settings, Activity,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, Users, TrendingUp, CheckSquare,
  Calendar, BarChart2, Shield, Settings, Activity, Building2,
};

const NAV_ITEMS = [
  { key: 'dashboard',    label: 'Dashboard',     href: '/dashboard',          icon: 'LayoutDashboard' },
  { key: 'customers',    label: 'Mijozlar',       href: '/customers',          icon: 'Users' },
  { key: 'deals',        label: 'Bitimlar',       href: '/deals',              icon: 'TrendingUp' },
  { key: 'tasks',        label: 'Vazifalar',      href: '/tasks',              icon: 'CheckSquare' },
  { key: 'meetings',     label: 'Uchrashuvlar',   href: '/meetings',           icon: 'Calendar' },
  { key: 'reports',      label: 'Hisobotlar',     href: '/reports',            icon: 'BarChart2' },
];

const ADMIN_ITEMS = [
  { key: 'users',        label: 'Xodimlar',       href: '/admin/users',        icon: 'Users' },
  { key: 'roles',        label: 'Rollar',         href: '/admin/roles',        icon: 'Shield' },
  { key: 'activity_log', label: 'Faoliyat',       href: '/admin/activity-log', icon: 'Activity' },
];

export function Sidebar({ open }: { open: boolean }) {
  const user = useAuthStore((s) => s.user);
  const permissions = user?.permissions ?? {};

  function canView(key: string) {
    if (!user) return false;
    if (user.isSuperAdmin) return true;
    return permissions[key]?.canView === true;
  }

  return (
    <aside className={cn(
      'flex flex-col shrink-0 transition-all duration-200 ease-in-out',
      'bg-sidebar border-r border-sidebar-border',
      open ? 'w-60' : 'w-14',
    )}>
      {/* Logo */}
      <div className={cn(
        'flex items-center border-b border-sidebar-border h-14 shrink-0',
        open ? 'px-4 gap-3' : 'justify-center px-0',
      )}>
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary shrink-0">
          <Building2 className="w-4 h-4 text-white" />
        </div>
        {open && (
          <span className="font-semibold text-sidebar-foreground text-sm tracking-tight">
            Velora
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.filter((item) => canView(item.key)).map((item) => {
          const Icon = iconMap[item.icon] ?? LayoutDashboard;
          return (
            <NavLink
              key={item.key}
              to={item.href}
              title={!open ? item.label : undefined}
              className={({ isActive }) => cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150',
                'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent',
                isActive && 'bg-sidebar-accent text-sidebar-foreground font-medium',
                !open && 'justify-center px-2',
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {open && <span>{item.label}</span>}
            </NavLink>
          );
        })}

        {/* Admin bo'lim */}
        {user?.isSuperAdmin && (
          <>
            <div className={cn('pt-4 pb-1', open ? 'px-2.5' : 'px-0')}>
              {open
                ? <p className="text-[11px] font-semibold text-sidebar-foreground/30 uppercase tracking-widest">Admin</p>
                : <div className="border-t border-sidebar-border" />
              }
            </div>
            {ADMIN_ITEMS.map((item) => {
              const Icon = iconMap[item.icon] ?? Shield;
              return (
                <NavLink
                  key={item.key}
                  to={item.href}
                  title={!open ? item.label : undefined}
                  className={({ isActive }) => cn(
                    'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150',
                    'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent',
                    isActive && 'bg-sidebar-accent text-sidebar-foreground font-medium',
                    !open && 'justify-center px-2',
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {open && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      {/* User info */}
      {open && user && (
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-semibold shrink-0">
              {user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">{user.fullName}</p>
              <p className="text-[11px] text-sidebar-foreground/40 truncate">
                {user.isSuperAdmin ? 'Super Admin' : user.roles?.[0]?.name ?? ''}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
