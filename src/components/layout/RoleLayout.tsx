import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';

interface NavItem {
  label: string;
  href?: string;
  active?: boolean;
}

interface RoleLayoutProps {
  roleLabel: string;
  userName?: string | null;
  clinicName?: string | null;
  clinicCode?: string | null;
  accentColor?: 'blue' | 'green' | 'purple' | 'orange' | 'yellow';
  navItems?: NavItem[];
  onLogout: () => void;
  children: React.ReactNode;
}

export const RoleLayout: React.FC<RoleLayoutProps> = ({
  roleLabel,
  userName,
  clinicName,
  clinicCode,
  accentColor = 'blue',
  navItems,
  onLogout,
  children,
}) => {
  const accentClass =
    accentColor === 'green'
      ? 'from-emerald-500 to-emerald-600'
      : accentColor === 'purple'
      ? 'from-violet-500 to-purple-600'
      : accentColor === 'orange'
      ? 'from-amber-500 to-amber-600'
      : accentColor === 'yellow'
      ? 'from-amber-400 to-yellow-500'
      : 'from-sky-500 to-sky-600';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <div className="flex-1 flex flex-col">
        <header className={`bg-gradient-to-r ${accentClass} text-white`}>
          <div className="px-4 md:px-6 py-3 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs uppercase tracking-wide opacity-80">
                {roleLabel} workspace
              </div>
              <div className="text-lg font-semibold leading-tight">
                {clinicName}{' '}
                {clinicCode && (
                  <span className="text-sky-100/80 text-xs font-normal">
                    ({clinicCode})
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {navItems && navItems.length > 0 && (
                <nav className="flex items-center gap-2">
                  {navItems.map((item) =>
                    item.href ? (
                      <Link
                        key={item.label}
                        to={item.href}
                        className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                          item.active
                            ? 'bg-white/20 text-white'
                            : 'text-white/90 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    ) : null
                  )}
                </nav>
              )}
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs opacity-90">Signed in</span>
                <span className="text-sm font-medium truncate max-w-[160px]">
                  {userName}
                </span>
              </div>
              <Button
                size="sm"
                className="bg-white text-slate-900 hover:bg-slate-100 border-none px-3 py-1 h-8 text-xs font-medium"
                onClick={onLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 md:px-6 py-5 bg-slate-100">
          <div className="max-w-6xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-white shadow-soft p-4 md:p-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

