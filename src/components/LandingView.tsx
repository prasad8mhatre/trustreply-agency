import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Sparkles,
  FileSearch,
  GitMerge,
  Split,
  CheckCircle2,
  Globe2,
  Check,
  Clock,
  Lock,
  Layers,
  Terminal,
  Quote,
} from 'lucide-react';
import { AppView } from '../types';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  onOpenAuditModal: (tier?: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onOpenAuditModal }) => {
  const [activeCapability, setActiveCapability] = useState<'ingest' | 'match' | 'triage' | 'signoff'>('ingest');
  const [activeRegionTab, setActiveRegionTab] = useState<'AMER' | 'EMEA' | 'UAE' | 'APAC'>('AMER');

  const capabilities = {
    ingest: {
      label: 'Ingest',
      badge: '01 / PARSE',
      title: 'Parse any vendor questionnaire like a senior GRC analyst.',
      description:
        'TrustReply ingests multi-tab SIG Lite, CAIQ v4, HECVAT, and custom Excel/CSV security spreadsheets—preserving row IDs, conditional sub-questions, and compliance domains with zero manual copy-pasting.',
      snippet: `$ trustreply ingest --file sig_lite_2026.csv\n✓ Parsed 148 controls across 12 domains\n✓ Detected 14 conditional follow-ups\n✓ Ready for Policy Vault retrieval`,
      icon: FileSearch,
    },
    match: {
      label: 'Match',
      badge: '02 / EXTRACT & CITE',
      title: 'Retrieve grounded answers with exact policy citations.',
      description:
        'Our retrieval engine maps every control question against your SOC 2 Type II report, ISO 27001 policies, and sub-processor list—attaching exact section citations and a 0–100% confidence score.',
      snippet: `Q-04: "Is customer data encrypted at rest and in transit?"\n→ Match: Encryption & KMS Policy §2.1 (96% Confidence)\n→ Draft: "AES-256-GCM at rest via AWS KMS; TLS 1.3 in transit."`,
      icon: GitMerge,
    },
    triage: {
      label: 'Triage',
      badge: '03 / SPLIT',
      title: 'Automatically separate auto-verified answers from real gaps.',
      description:
        'Intelligent confidence thresholds route 80%+ of routine questions straight to ready-to-approve status while isolating edge cases and missing controls for focused human review.',
      snippet: `Triage Summary (148 Questions):\n• 119 High Confidence (≥80%) — Auto-cited\n• 22 Needs Review (50–79%) — Queued for GRC Lead\n• 7 Gap Detected (<50%) — Mitigation drafted`,
      icon: Split,
    },
    signoff: {
      label: 'Sign-Off',
      badge: '04 / EDIT & DELIVER',
      title: 'Human GRC verification and audit-ready export in 24 hours.',
      description:
        'A dedicated GRC specialist reviews every flagged answer, writes defensible mitigation language for gaps, signs off on the final package, and exports your completed CSV & Executive PDF.',
      snippet: `✓ 148/148 controls verified & signed off\n✓ Exported: enterprise_vendor_sig_signed.csv\n✓ Exported: executive_compliance_signoff.pdf`,
      icon: CheckCircle2,
    },
  };

  const regionUseCases = {
    AMER: {
      tab: 'AMER SaaS',
      title: 'Unblock US Enterprise Procurement & Fortune 500 Deals',
      description:
        'Clear 300-question SIG Lite, CAIQ, and HIPAA/BAA security reviews without pulling your CTO or Lead Engineer off product sprints. Built for Seed–Series B SaaS teams selling up-market.',
      frameworks: ['SOC 2 Type II', 'SIG Lite / Core', 'HIPAA / HITECH', 'CCPA / CPRA'],
      quote:
        'TrustReply cleared a 220-question Fortune 100 security spreadsheet in 19 hours—our AE closed the $85k ARR contract the same week.',
      author: 'VP of Sales, Series A B2B SaaS (San Francisco)',
    },
    EMEA: {
      tab: 'EMEA Enterprise',
      title: 'Pass Strict GDPR, ISO 27001 & DORA Vendor Audits',
      description:
        'Navigate European enterprise due diligence with accurate Art. 28 DPA responses, Standard Contractual Clauses (SCCs), EU data-residency attestations, and DORA operational resilience mapping.',
      frameworks: ['GDPR Art. 28 / 33', 'ISO/IEC 27001:2022', 'DORA', 'UK Addendum'],
      quote:
        'Enterprise buyers in Germany and the UK reject vague AI fluff. Having cited ISO 27001 controls with human sign-off cut our security review cycle from 3 weeks to 1 day.',
      author: 'Head of Operations, FinTech Infrastructure (London)',
    },
    UAE: {
      tab: 'UAE & GCC',
      title: 'Win Government, Banking & Regulated GCC Tenders',
      description:
        'Meet UAE Personal Data Protection Law (PDPL), Abu Dhabi ADHICS healthcare standards, and Dubai DESC cloud requirements with audit-ready documentation that satisfies local procurement boards.',
      frameworks: ['UAE PDPL (Law 45/2021)', 'ADHICS Healthcare', 'SAMA CSF', 'DESC Cloud'],
      quote:
        'We used to lose weeks translating our global SOC 2 controls into UAE PDPL & DESC tender formats. TrustReply handles every tender questionnaire overnight.',
      author: 'Enterprise Partnerships Lead, Cloud SaaS (Dubai)',
    },
    APAC: {
      tab: 'APAC Exporters',
      title: 'Scale Cross-Border Sales from Singapore, India & Australia',
      description:
        'Comply with Singapore MAS TRM, PDPA, and Australia APRA/Essential Eight vendor assessments while selling into global enterprise accounts across time zones.',
      frameworks: ['Singapore PDPA', 'MAS TRM', 'Australia APRA', 'ISO 27017/27018'],
      quote:
        'Our 25-person engineering team in Bengaluru had no dedicated GRC hire. TrustReply became our overnight security desk for US and Singapore enterprise deals.',
      author: 'Co-Founder & CTO, Developer Tools Startup (Singapore)',
    },
  };

  const frameworks = [
    'SIG Lite',
    'CAIQ v4',
    'SOC 2 Type II',
    'ISO 27001:2022',
    'GDPR',
    'UAE PDPL',
    'HIPAA',
    'HECVAT',
    'NIST 800-53',
    'MAS TRM',
  ];

  const tiers = [
    {
      name: 'Free 10-Q Audit',
      price: '$0',
      cadence: '24h sample',
      tagline: 'Test our accuracy on your hardest live questionnaire first.',
      features: [
        'First 10 questions answered & cited',
        'Confidence score + gap check',
        '24-hour turnaround, zero obligation',
        'Delivered in CSV + Executive preview',
      ],
      cta: 'Request Free 10-Q Audit',
      tierValue: 'Free 10-Question Audit',
      highlighted: false,
    },
    {
      name: 'Pilot',
      price: '$750',
      cadence: 'one-time',
      tagline: 'Unblock an urgent enterprise deal this week.',
      features: [
        '1 complete questionnaire (up to 150 questions)',
        '24-hour guaranteed turnaround',
        'Policy Vault setup (8 core policies)',
        'Every answer cited + human GRC sign-off',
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
        'Gap mitigation language & Slack escalation',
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
        '12-hour priority SLA (AMER / EMEA / UAE)',
        'Custom Trust Center & sub-processor pack',
        'Dedicated fractional GRC Architect',
      ],
      cta: 'Choose Scale',
      tierValue: '$3,500/mo Scale Retainer',
      highlighted: false,
    },
  ];

  const activeCap = capabilities[activeCapability];
  const ActiveCapIcon = activeCap.icon;
  const activeReg = regionUseCases[activeRegionTab];

  return (
    <div className="relative overflow-hidden">
      {/* Top Announcement Bar (Reducto-style) */}
      <div className="border-b border-slate-800/80 bg-slate-900/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-center text-center">
          <button
            onClick={() => onNavigate('workbench')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
          >
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold text-[11px]">
              NEW
            </span>
            <span>
              Introducing <strong className="text-white">TrustReply Engine</strong>: parse, cite, and sign off SIG, CAIQ &amp; SOC 2 questionnaires in 24 hours
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-24 bg-grid-pattern border-b border-slate-800/70">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.06] via-transparent to-[#070B14] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05]">
              Turn questionnaires into{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                signed-off deals
              </span>
              .
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              The agentic due diligence agency for B2B teams who demand enterprise accuracy at scale. One workflow for every security review.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate('workbench')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base shadow-lg shadow-emerald-500/25 transition-all"
              >
                Try Live Workbench
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenAuditModal('Free 10-Question Audit')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-base transition-all"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Request Free 10-Q Audit
              </button>
            </div>
          </div>

          {/* Trust & Framework Strip */}
          <div className="mt-16 pt-10 border-t border-slate-800/70 text-center">
            <p className="text-xs sm:text-sm text-slate-400 mb-6">
              Helping everyone from <strong className="text-slate-200">Seed startups</strong> to{' '}
              <strong className="text-slate-200">Enterprise B2B teams</strong> pass vendor security reviews.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-4xl mx-auto">
              {frameworks.map((fw) => (
                <span
                  key={fw}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono font-medium text-slate-300"
                >
                  {fw}
                </span>
              ))}
            </div>
          </div>

          {/* Spotlight Card (Reducto Office SDK style) */}
          <div className="mt-14 max-w-5xl mx-auto rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/95 to-emerald-950/30 border border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                Introducing TrustReply Workbench
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Ingest, cite, verify, and export .csv, .xlsx &amp; .pdf questionnaires
              </h3>
              <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
                80% automated retrieval from your Policy Vault + 20% human GRC verification—without pulling engineers off product work.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => onNavigate('workbench')}
                className="px-5 py-2.5 rounded-lg bg-white text-slate-950 hover:bg-slate-200 font-semibold text-sm transition-colors"
              >
                Open Workbench
              </button>
              <button
                onClick={() => onNavigate('playbook')}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition-colors"
              >
                View Playbook
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Capabilities (Reducto Parse/Extract/Split/Edit style) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-800/70">
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">Product</div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Free your team from security spreadsheets.
          </h2>
          <p className="mt-3 text-slate-400 text-base sm:text-lg">
            A structured, verifiable pipeline for every vendor assessment—combining AI speed with human compliance accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left selector tabs */}
          <div className="lg:col-span-5 space-y-2.5">
            {(Object.keys(capabilities) as Array<keyof typeof capabilities>).map((key) => {
              const item = capabilities[key];
              const isActive = activeCapability === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveCapability(key)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-slate-900 border-emerald-500/50 shadow-lg shadow-emerald-500/5'
                      : 'bg-slate-900/30 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-semibold text-base ${isActive ? 'text-white' : 'text-slate-300'}`}>
                      {item.label}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400">{item.badge}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.title}</p>
                </button>
              );
            })}
          </div>

          {/* Right detail + code/terminal card */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ActiveCapIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-mono text-emerald-400">{activeCap.badge}</div>
                <h3 className="text-xl font-bold text-white">{activeCap.title}</h3>
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
              {activeCap.description}
            </p>
            <div className="rounded-xl bg-[#05080F] border border-slate-800 p-4 font-mono text-xs text-emerald-300 whitespace-pre-wrap leading-relaxed">
              <div className="flex items-center gap-2 text-slate-500 mb-2 pb-2 border-b border-slate-800/80">
                <Terminal className="w-3.5 h-3.5" />
                <span>trustreply-pipeline</span>
              </div>
              {activeCap.snippet}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => onNavigate('workbench')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Run this in the Live Workbench
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Use Cases (Reducto Industries Tabs style) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-800/70">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
              <Globe2 className="w-3.5 h-3.5" />
              Use Cases
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Powering fast-closing B2B teams worldwide.
            </h2>
            <p className="mt-2 text-slate-400">
              Trusted across regions where compliance accuracy determines whether a deal closes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(regionUseCases) as Array<keyof typeof regionUseCases>).map((code) => (
              <button
                key={code}
                onClick={() => setActiveRegionTab(code)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeRegionTab === code
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {regionUseCases[code].tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8">
          <div className="lg:col-span-7">
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
              {activeRegionTab} Region
            </span>
            <h3 className="text-2xl font-bold text-white mt-1.5">{activeReg.title}</h3>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
              {activeReg.description}
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {activeReg.frameworks.map((fw) => (
                <span
                  key={fw}
                  className="px-3 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200"
                >
                  {fw}
                </span>
              ))}
            </div>
            <div className="mt-6">
              <button
                onClick={() => onOpenAuditModal(`Free 10-Q Audit (${activeRegionTab})`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                Get started in {activeRegionTab}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-slate-950/90 border border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <Quote className="w-6 h-6 text-emerald-500/50 mb-3" />
              <p className="text-sm sm:text-base text-slate-200 italic leading-relaxed">
                "{activeReg.quote}"
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-800/80 text-xs font-medium text-slate-400">
              {activeReg.author}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works + Big Metric (Reducto "Built to read the way humans do") */}
      <section className="py-20 bg-slate-950/60 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                How it works
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-8">
                Built to review the way GRC leads do.
              </h2>
              <div className="space-y-6">
                {[
                  {
                    step: '01',
                    title: 'See the whole Policy Vault',
                    desc: 'Understands your SOC 2 controls, encryption specs, sub-processors, and regional addenda together in context.',
                  },
                  {
                    step: '02',
                    title: 'Reason through complex questionnaires',
                    desc: 'Handles conditional follow-ups, multi-framework mappings (SIG ↔ ISO ↔ PDPL), and ambiguous buyer phrasing.',
                  },
                  {
                    step: '03',
                    title: 'Produce grounded, signed-off output',
                    desc: 'Every answer ships with exact source citations, confidence scoring, and human GRC accountability.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <span className="text-xs font-mono font-bold text-emerald-400 pt-1">{item.step}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                      <p className="text-sm text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 text-center">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Turnaround &amp; Accuracy
              </div>
              <div className="text-5xl sm:text-6xl font-extrabold text-white tracking-tight">24h</div>
              <div className="text-sm font-medium text-emerald-400 mt-2">
                Guaranteed Enterprise SLA
              </div>
              <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-800 text-left">
                <div>
                  <div className="text-2xl font-bold text-white">80%+</div>
                  <div className="text-xs text-slate-400">Auto-cited from Policy Vault</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">100%</div>
                  <div className="text-xs text-slate-400">Human GRC signed off</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All-in-one Features Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-800/70">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            Features
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            The all-in-one agentic due diligence desk.
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Layers,
              title: 'Multi-Format Support',
              desc: 'SIG Lite, CAIQ, HECVAT, custom CSV/XLSX spreadsheets, and vendor portals.',
            },
            {
              icon: Lock,
              title: 'Zero Data Retention',
              desc: 'Mutual NDA + tenant-isolated Policy Vault. Your security posture never trains models.',
            },
            {
              icon: Clock,
              title: '24h Turnaround SLA',
              desc: 'Upload by 5 PM, receive cited & signed-off deliverables by next business day.',
            },
            {
              icon: ShieldCheck,
              title: 'Living Trust Library',
              desc: 'Every approved answer updates your reusable knowledge base for future deals.',
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
                <Icon className="w-5 h-5 text-emerald-400 mb-3" />
                <h3 className="font-semibold text-white text-sm">{f.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Start with a Free 10-Question Audit. Scale as deals close.
          </h2>
          <p className="mt-3 text-slate-400">
            Cheaper than one missed enterprise deal. Zero long-term lock-in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-6 flex flex-col justify-between border ${
                tier.highlighted
                  ? 'bg-gradient-to-b from-emerald-500/10 to-slate-900/90 border-emerald-500/50 shadow-xl shadow-emerald-500/10'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                  {tier.highlighted && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white">{tier.price}</span>
                  <span className="text-xs text-slate-400">{tier.cadence}</span>
                </div>
                <p className="mt-2.5 text-xs text-slate-400 leading-relaxed">{tier.tagline}</p>

                <ul className="mt-6 space-y-2.5 border-t border-slate-800 pt-5">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onOpenAuditModal(tier.tierValue)}
                className={`mt-7 w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-all ${
                  tier.highlighted
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
