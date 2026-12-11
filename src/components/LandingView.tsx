import React from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Cpu,
  UserCheck,
  FileCheck2,
  Globe2,
  Check,
  Clock,
  Lock,
  Layers,
  Rocket,
} from 'lucide-react';
import { AppView } from '../types';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  onOpenAuditModal: (tier?: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onOpenAuditModal }) => {
  const regions = [
    {
      code: 'AMER',
      title: 'North & South America',
      frameworks: ['SOC 2 Type II', 'HIPAA / HITECH', 'SIG Lite / Core', 'CCPA / CPRA'],
      detail: 'Built for US enterprise procurement gates, healthcare BAAs, and Fortune 500 vendor onboarding.',
      accent: 'from-emerald-500/20 to-cyan-500/5 border-emerald-500/30',
    },
    {
      code: 'EMEA',
      title: 'Europe & UK',
      frameworks: ['GDPR Art. 28 / 33', 'ISO/IEC 27001:2022', 'DORA', 'UK Addendum'],
      detail: 'Full SCC mapping, DPIA evidence packaging, and EU data-residency attestation.',
      accent: 'from-cyan-500/20 to-blue-500/5 border-cyan-500/30',
    },
    {
      code: 'UAE / MENA',
      title: 'UAE & Gulf Enterprise',
      frameworks: ['UAE PDPL (Law 45/2021)', 'ADHICS Healthcare', 'SAMA CSF', 'DESC Cloud'],
      detail: 'Tailored for Abu Dhabi & Dubai government, fintech, and regulated healthcare vendor reviews.',
      accent: 'from-amber-500/20 to-orange-500/5 border-amber-500/30',
    },
    {
      code: 'APAC',
      title: 'Asia-Pacific',
      frameworks: ['Singapore PDPA', 'MAS TRM', 'Australia APRA', 'ISO 27017/27018'],
      detail: 'Rapid cross-border transfer compliance and cloud security alignment for APAC expansions.',
      accent: 'from-violet-500/20 to-purple-500/5 border-violet-500/30',
    },
  ];

  const tiers = [
    {
      name: 'Pilot',
      price: '$750',
      cadence: 'one-time',
      tagline: 'Unblock an urgent enterprise deal this week.',
      features: [
        '1 complete questionnaire (up to 150 questions)',
        '24-hour guaranteed turnaround',
        'Policy Vault setup (8 core policies)',
        'Every answer cited + confidence-scored',
        'Human GRC Sign-Off & Executive PDF',
      ],
      cta: 'Start $750 Pilot',
      tierValue: '$750 Pilot (Single Questionnaire)',
      highlighted: false,
    },
    {
      name: 'Growth',
      price: '$1,800',
      cadence: '/ month',
      tagline: 'For Series A–B sales teams closing 2–4 enterprise deals monthly.',
      features: [
        'Up to 4 questionnaires / month (SIG, CAIQ, Custom)',
        '24-hour SLA with dedicated GRC Lead',
        'Living Policy Vault synced to your updates',
        'Gap remediation language & mitigation notes',
        'Slack / RevOps escalation channel',
      ],
      cta: 'Choose Growth',
      tierValue: '$1,800/mo Growth Retainer',
      highlighted: true,
    },
    {
      name: 'Scale',
      price: '$3,500',
      cadence: '/ month',
      tagline: 'Unlimited deal velocity for high-growth security-first orgs.',
      features: [
        'Unlimited questionnaires & vendor portals',
        '12-hour priority SLA across AMER / EMEA / UAE',
        'Custom Trust Center & sub-processor pack',
        'Quarterly policy refresh & gap closure sprints',
        'Dedicated fractional GRC Architect',
      ],
      cta: 'Choose Scale',
      tierValue: '$3,500/mo Scale Retainer',
      highlighted: false,
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 bg-grid-pattern border-b border-slate-800/70">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.06] via-transparent to-[#070B14] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-medium text-emerald-300 mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              80% AI Policy Retrieval + 20% Human GRC Sign-Off
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Clear Enterprise Security Questionnaires in{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                24 Hours
              </span>{' '}
              — Not 3 Weeks
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Stop pulling senior engineers off product to fill out 200-row SIG Lite and CAIQ
              spreadsheets. TrustReply pairs deterministic policy retrieval with human GRC
              reviewers to deliver audit-ready, cited responses overnight.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                onClick={() => onNavigate('workbench')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm sm:text-base transition-all shadow-xl shadow-emerald-500/20"
              >
                Try Live Workbench
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenAuditModal('Free 10-Question Audit')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-sm sm:text-base transition-all"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Request Free 10-Question Audit
              </button>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              { label: 'Turnaround SLA', value: '24 Hours', sub: 'vs. 15–21 day industry avg' },
              { label: 'Delivery Engine', value: '80 / 20', sub: 'AI Retrieval + Human GRC' },
              { label: 'Citation Grounding', value: '100%', sub: 'Zero unverified claims' },
              { label: 'Eng Hours Saved', value: '18+ hrs', sub: 'Per SIG / CAIQ submission' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/90 backdrop-blur-sm"
              >
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-white tracking-tight">{stat.value}</p>
                <p className="mt-0.5 text-xs text-emerald-400/90">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-b border-slate-800/70 bg-[#080D18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
              The TrustReply Architecture
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white tracking-tight">
              How 80% AI Retrieval + 20% Human GRC Sign-Off Works
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              Pure AI tools hallucinate controls and create legal liability. Pure agencies take 3
              weeks. We combine both for speed without compliance risk.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: <Layers className="w-5 h-5 text-cyan-400" />,
                title: 'Ingest Policy Vault & Questionnaire',
                desc: 'Upload your SOC 2 report, ISO policies, or markdown docs alongside any SIG Lite, CAIQ, or custom Excel/CSV questionnaire.',
              },
              {
                step: '02',
                icon: <Cpu className="w-5 h-5 text-emerald-400" />,
                title: '80% AI BM25 Retrieval & Scoring',
                desc: 'Our engine scores every question against your Policy Vault, drafts grounded answers, cites exact policy versions, and flags control gaps.',
              },
              {
                step: '03',
                icon: <UserCheck className="w-5 h-5 text-amber-400" />,
                title: '20% Human GRC Sign-Off & Export',
                desc: 'A senior GRC reviewer verifies every "Needs Review" item, crafts compliant gap mitigations, signs off, and exports CSV + Executive PDF.',
              },
            ].map((card) => (
              <div
                key={card.step}
                className="relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center">
                    {card.icon}
                  </div>
                  <span className="font-mono text-xs text-slate-500">STEP {card.step}</span>
                </div>
                <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Coverage */}
      <section className="py-20 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5" />
                Global Regulatory Coverage
              </span>
              <h2 className="mt-2 text-3xl font-bold text-white tracking-tight">
                One Workbench Across AMER, EMEA, UAE & APAC
              </h2>
            </div>
            <button
              onClick={() => onNavigate('workbench')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              Inspect pre-loaded regional policies
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {regions.map((r) => (
              <div
                key={r.code}
                className={`p-5 rounded-2xl bg-gradient-to-b ${r.accent} border flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-950/70 text-white border border-slate-700/70">
                      {r.code}
                    </span>
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-white">{r.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{r.detail}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/70 flex flex-wrap gap-1.5">
                  {r.frameworks.map((fw) => (
                    <span
                      key={fw}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950/80 text-slate-200 border border-slate-800"
                    >
                      {fw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-20 bg-[#080D18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
              Transparent Pricing
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white tracking-tight">
              Start with a $750 Pilot or Lock In 24h Deal Velocity
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Every plan includes our Free 10-Question Audit benchmark before you commit.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-2xl p-7 flex flex-col justify-between border ${
                  tier.highlighted
                    ? 'bg-slate-900 border-emerald-500/60 shadow-2xl shadow-emerald-500/10'
                    : 'bg-slate-900/50 border-slate-800'
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-bold uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                    <Clock className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-white">{tier.price}</span>
                    <span className="text-sm text-slate-400">{tier.cadence}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{tier.tagline}</p>

                  <ul className="mt-6 space-y-3 border-t border-slate-800 pt-6">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onOpenAuditModal(tier.tierValue)}
                  className={`mt-8 w-full py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${
                    tier.highlighted
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 max-w-6xl mx-auto">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-semibold text-white">
                  Want to see the BM25 Retrieval + GRC Sign-Off engine in action?
                </h4>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  The Live Workbench is pre-loaded with 8 enterprise policies and a 15-question SIG
                  Lite / CAIQ questionnaire. Upload your own CSV or inspect the GTM Playbook.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
              <button
                onClick={() => onNavigate('playbook')}
                className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition-colors"
              >
                <Rocket className="w-4 h-4 text-cyan-400" />
                GTM Playbook
              </button>
              <button
                onClick={() => onNavigate('workbench')}
                className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Open Workbench
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
