import { Shield, ShieldCheck } from 'lucide-react';
import { ConnectionStatus } from '../types/vpn';

export type ActiveTab = 'dashboard' | 'servers' | 'settings';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  status: ConnectionStatus;
  onQuickToggle: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  status,
  onQuickToggle,
}: TopBarProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'dashboard', label: 'لوحة الاتصال' },
    { id: 'servers', label: 'أقوى السيرفرات' },
    { id: 'settings', label: 'الإعدادات' },
  ];

  const actionLabel =
    status === 'connected'
      ? 'VPN نشط · إيقاف'
      : status === 'connecting'
        ? 'جاري الاتصال...'
        : 'اتصال سريع';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md px-1 py-1"
        >
          <Shield className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
          <span dir="ltr">OMAR_VPN</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-sm ${
                  isActive
                    ? 'text-slate-950 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-teal-700 dark:bg-teal-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickToggle}
            disabled={status === 'connecting'}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-600 disabled:opacity-60 ${
              status === 'connected'
                ? 'bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950 hover:bg-emerald-800 dark:hover:bg-emerald-400'
                : 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-400'
            }`}
          >
            {status === 'connected' && <ShieldCheck className="w-4 h-4 shrink-0" />}
            <span>{actionLabel}</span>
          </button>
        </div>
      </div>

      {/* Mobile compact tab strip */}
      <nav
        aria-label="التنقل على الجوال"
        className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-teal-700 dark:border-teal-400 text-slate-950 dark:text-white font-semibold'
                  : 'border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
