import React from 'react';
import { ShieldCheck, Sparkles, Terminal, Rocket, ArrowUpRight } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenAuditModal: (tier?: string) => void;
  auditCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onChangeView,
  onOpenAuditModal,
  auditCount,
}) => {
  const navItems: { id: AppView; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'landing', label: 'Agency Landing', icon: <ShieldCheck className="w-4 h-4" /> },
    {
      id: 'workbench',
      label: 'Live Workbench',
      icon: <Terminal className="w-4 h-4" />,
      badge: 'BM25 + GRC',
    },
    { id: 'playbook', label: 'GTM Playbook', icon: <Rocket className="w-4 h-4" /> },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onChangeView('landing')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#111315] flex items-center justify-center shadow-sm group-hover:bg-black transition-colors">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#111315] tracking-tight text-base">Attesto</span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-neutral-100 text-[#111315] border border-neutral-200">
                24H SLA
              </span>
            </div>
            <p className="text-[11px] text-[#5E6266] hidden sm:block leading-none mt-0.5">
              AI-Native Security Due Diligence
            </p>
          </div>
        </button>

        {/* Center Switcher */}
        <nav className="flex items-center bg-neutral-100 border border-neutral-200 rounded-xl p-1 gap-1">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? 'bg-white text-[#111315] shadow-sm border border-neutral-200'
                    : 'text-[#5E6266] hover:text-[#111315] hover:bg-white/60 border border-transparent'
                }`}
              >
                <span className={active ? 'text-[#111315]' : 'text-neutral-400'}>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="hidden md:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 text-[#5E6266] border border-neutral-200">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right CTA */}
        <div className="flex items-center gap-2.5">
          {auditCount > 0 && (
            <button
              onClick={() => onOpenAuditModal()}
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-mono text-[#111315] bg-white border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 px-2.5 py-1.5 rounded-lg transition-colors"
              title="View saved audit requests"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              {auditCount} Saved {auditCount === 1 ? 'Audit' : 'Audits'}
            </button>
          )}
          <button
            onClick={() => onOpenAuditModal('Free 10-Question Audit')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#181A1C] hover:bg-black text-white shadow-sm active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/40"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Request Free 10-Q Audit</span>
            <span className="sm:hidden">10-Q Audit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
