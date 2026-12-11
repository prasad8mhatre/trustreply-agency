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
    <header className="no-print sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => onChangeView('landing')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 p-[1px] shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full rounded-[7px] bg-[#0B1120] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white tracking-tight text-base">TrustReply</span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                24H SLA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block leading-none mt-0.5">
              AI-Native Security Due Diligence
            </p>
          </div>
        </button>

        {/* Center Switcher */}
        <nav className="flex items-center bg-slate-900/90 border border-slate-800 rounded-xl p-1 gap-1">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <span className={active ? 'text-emerald-400' : 'text-slate-500'}>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="hidden md:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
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
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-mono text-slate-300 bg-slate-900 border border-slate-800 hover:border-slate-700 px-2.5 py-1.5 rounded-lg transition-colors"
              title="View saved audit requests"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {auditCount} Saved {auditCount === 1 ? 'Audit' : 'Audits'}
            </button>
          )}
          <button
            onClick={() => onOpenAuditModal('Free 10-Question Audit')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Free 10-Q Audit</span>
            <span className="sm:hidden">Audit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
