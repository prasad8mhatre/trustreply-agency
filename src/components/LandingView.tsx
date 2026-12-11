import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ShieldCheck,
  Check,
  Lock,
  Database,
  EyeOff,
  Play,
  ChevronDown,
  Mail,
  Sparkles,
} from 'lucide-react';
import { AppView, AuditRequest } from '../types';
import { DEFAULT_POLICIES } from '../data/policies';
import { runRetrievalBatch } from '../engine/retrieval';
import { LegalDocType } from './LegalModal';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  onOpenAuditModal: (tier?: string) => void;
  onSubmitAudit: (req: Omit<AuditRequest, 'id' | 'submittedAt'>) => AuditRequest;
  onLoadQuestionsToWorkbench: (questionsText: string) => void;
  onOpenLegalModal: (tab: LegalDocType) => void;
}

interface StudioSampleItem {
  id: string;
  shortTitle: string;
  domain: string;
  question: string;
  confidence: number;
  status: 'High Confidence' | 'Needs Review' | 'Gap Detected';
  draftAnswer: string;
  signOff: {
    approved: boolean;
    label: string;
    timestamp: string;
  };
  citation: {
    policyTitle: string;
    sectionId: string;
    version: string;
    excerpt: string;
  };
}

const STUDIO_SAMPLES: StudioSampleItem[] = [
  {
    id: 'SIG-01',
    shortTitle: 'Encryption at Rest',
    domain: 'Cryptography & KMS',
    question:
      'Is customer production data encrypted at rest and in transit using industry-standard cryptographic algorithms and managed key rotation?',
    confidence: 96,
    status: 'High Confidence',
    draftAnswer:
      'Yes. All customer production databases, object storage, and backups are encrypted at rest using AES-256-GCM managed via AWS KMS with automated 365-day key rotation. Data in transit is enforced over TLS 1.3 (minimum TLS 1.2) with HSTS.',
    signOff: {
      approved: true,
      label: 'Signed off by A. Vance (GRC Lead)',
      timestamp: 'Verified · 2026-12-11 09:14 UTC',
    },
    citation: {
      policyTitle: 'Encryption & KMS Policy',
      sectionId: 'Encryption & KMS Policy §2.1',
      version: 'v3.2',
      excerpt:
        '§2.1 At-Rest & In-Transit Controls: Production RDS, S3, and EBS volumes enforce AES-256-GCM encryption via dedicated AWS KMS customer-managed CMKs with annual automatic rotation. External ingress requires TLS 1.3.',
    },
  },
  {
    id: 'SIG-04',
    shortTitle: 'SSO & MFA',
    domain: 'Identity & Access',
    question:
      'Do you enforce SAML 2.0 / OIDC single sign-on and phishing-resistant multi-factor authentication for all workforce and privileged access?',
    confidence: 94,
    status: 'High Confidence',
    draftAnswer:
      'Yes. Workforce authentication is centralized through Okta via SAML 2.0 with mandatory FIDO2/WebAuthn hardware MFA. Privileged AWS and production Kubernetes access requires just-in-time elevation and is logged to an immutable SIEM.',
    signOff: {
      approved: true,
      label: 'Signed off by A. Vance (GRC Lead)',
      timestamp: 'Verified · 2026-12-11 09:16 UTC',
    },
    citation: {
      policyTitle: 'Identity & Access Management Policy',
      sectionId: 'IAM & Authentication Policy §3.4',
      version: 'v2.8',
      excerpt:
        '§3.4 Workforce MFA & SSO: All employees authenticate via Okta SAML 2.0. Hardware-backed WebAuthn/FIDO2 MFA is enforced for all SaaS, VPN, and cloud console sessions; SCIM deprovisioning revokes access within 15 minutes.',
    },
  },
  {
    id: 'GDPR-09',
    shortTitle: 'EU/UAE Data Residency',
    domain: 'Privacy & Residency',
    question:
      'Can customer tenant data be pinned to EU (Frankfurt) or UAE (Dubai) regions with Standard Contractual Clauses (SCCs) and PDPL compliance?',
    confidence: 89,
    status: 'High Confidence',
    draftAnswer:
      'Yes. Enterprise tenants may pin primary storage and backups to eu-central-1 (Frankfurt) or me-central-1 (UAE). Cross-border transfers are governed by our signed DPA incorporating EU SCCs (Module 2) and UAE Federal Decree-Law No. 45/2021 (PDPL).',
    signOff: {
      approved: true,
      label: 'Signed off by A. Vance (GRC Lead)',
      timestamp: 'Verified · 2026-12-11 09:19 UTC',
    },
    citation: {
      policyTitle: 'Data Residency & Transfer Addendum',
      sectionId: 'Data Residency Addendum §1.2',
      version: 'v2.1',
      excerpt:
        '§1.2 Regional Pinning & Transfers: Tenant data remains pinned to the customer-selected region (US-East, EU-Frankfurt, or UAE-Dubai). Sub-processor transfers rely on executed EU SCCs, UK Addendum, and UAE PDPL adequacy safeguards.',
    },
  },
  {
    id: 'APP-12',
    shortTitle: 'Annual Pen-Test / Gap',
    domain: 'Vulnerability & AppSec',
    question:
      'Please provide the attestation letter for your most recent CREST-accredited external penetration test completed within the past 6 months.',
    confidence: 48,
    status: 'Gap Detected',
    draftAnswer:
      '[Mitigation Drafted] Our latest CREST-accredited penetration test was completed 9 months ago (0 Critical, 1 Medium remediated). The scheduled H2 2026 re-test is booked for next month; interim automated DAST/SAST scan attestations are attached.',
    signOff: {
      approved: false,
      label: 'Gap Flagged · Mitigation Drafted',
      timestamp: 'Awaiting client confirmation on H2 re-test date',
    },
    citation: {
      policyTitle: 'Vulnerability & Pen-Test Policy',
      sectionId: 'AppSec & Pen-Test Policy §4.0',
      version: 'v1.9',
      excerpt:
        '§4.0 External Testing Cadence: Third-party CREST/OSCP penetration tests are conducted annually (last report: Q1 2026). Note: Policy Vault does not yet contain a 6-month interim attestation letter.',
    },
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Ingest',
    spec: 'SIG Lite · CAIQ v4 · XLSX/CSV',
    description:
      'Parse multi-tab vendor spreadsheets while preserving row IDs, conditional follow-ups, and framework mappings.',
  },
  {
    step: '02',
    title: 'Match & Cite',
    spec: 'BM25 + Policy Vault',
    description:
      'Retrieve grounded answers from your SOC 2, ISO 27001, and internal policies with exact section citations.',
  },
  {
    step: '03',
    title: 'Confidence Triage',
    spec: '≥80% Auto · <50% Gap',
    description:
      'Route high-confidence controls straight to sign-off while isolating missing controls and edge cases for review.',
  },
  {
    step: '04',
    title: 'Human Sign-Off',
    spec: '24h SLA · CSV + PDF',
    description:
      'A named GRC Lead verifies every flagged control, drafts gap mitigations, and exports your signed-off package.',
  },
];

const REGION_MATRIX = {
  AMER: {
    tab: 'AMER',
    label: 'AMER Enterprise',
    headline: 'Unblock US Enterprise & Fortune 500 Procurement',
    frameworks: ['SOC 2 Type II', 'SIG Lite / Core', 'CAIQ v4', 'HIPAA / HITECH', 'CCPA / CPRA'],
    input: 'SIG Lite, CAIQ v4, or custom .xlsx/.csv + SOC 2 Type II & internal policies',
    output: 'Completed buyer workbook + cited Executive Sign-Off PDF + gap mitigations',
    sla: '24-hour guaranteed SLA (12h priority on Scale)',
    accountability: 'Named US/AMER GRC Lead signs off every control & mitigation statement',
  },
  EMEA: {
    tab: 'EMEA',
    label: 'EMEA & UK',
    headline: 'Pass Strict GDPR, ISO 27001 & DORA Vendor Audits',
    frameworks: ['GDPR Art. 28 / 33', 'ISO/IEC 27001:2022', 'DORA', 'UK Addendum', 'EU SCCs'],
    input: 'EU buyer DORA / GDPR Art. 28 workbook + ISO 27001 SoA & DPA',
    output: 'Mapped control responses with SCC/residency citations + Sign-Off PDF',
    sla: '24-hour guaranteed SLA aligned to GMT / CET business hours',
    accountability: 'Human GRC specialist verifies GDPR, DORA & ISO 27001:2022 alignment',
  },
  UAE: {
    tab: 'UAE',
    label: 'UAE & GCC',
    headline: 'Win Government, Banking & Regulated GCC Tenders',
    frameworks: ['UAE PDPL (Law 45/2021)', 'ADHICS Healthcare', 'SAMA CSF', 'DESC Cloud'],
    input: 'GCC tender security matrix + global SOC 2 / ISO 27001 documentation',
    output: 'UAE PDPL / ADHICS / DESC-mapped workbook + Executive Sign-Off PDF',
    sla: '24-hour guaranteed SLA across Gulf Standard Time (GST)',
    accountability: 'GRC Lead reviews regional residency & regulatory clauses line-by-line',
  },
  APAC: {
    tab: 'APAC',
    label: 'APAC Exporters',
    headline: 'Scale Cross-Border Sales Across Singapore, India & Australia',
    frameworks: ['Singapore PDPA', 'MAS TRM', 'Australia APRA', 'ISO 27017 / 27018'],
    input: 'MAS TRM / APRA / SIG questionnaire + engineering security docs',
    output: 'Citation-backed CSV/XLSX deliverable + Executive Sign-Off PDF',
    sla: '24-hour overnight SLA across SGT / IST / AEST time zones',
    accountability: 'Dedicated GRC reviewer validates every gap & remediation timeline',
  },
};

const PRICING_TIERS = [
  {
    name: 'Free 10-Q Audit',
    price: '$0',
    cadence: '24h sample',
    tagline: 'Test citation accuracy on your hardest live questionnaire first.',
    features: [
      'First 10 questions answered & cited',
      'Confidence score + gap triage',
      '24-hour turnaround, zero obligation',
      'Delivered in CSV + Executive preview',
    ],
    cta: 'Request Free 10-Q Audit',
    tierValue: 'Free 10-Question Audit',
    primary: false,
  },
  {
    name: 'Pilot',
    price: '$750',
    cadence: 'one-time',
    tagline: 'Unblock an urgent enterprise deal this week.',
    features: [
      '1 complete questionnaire (up to 150 Qs)',
      '24-hour guaranteed turnaround',
      'Policy Vault setup (8 core policies)',
      'Every answer cited + human GRC sign-off',
    ],
    cta: 'Start $750 Pilot',
    tierValue: '$750 Pilot (Single Questionnaire)',
    primary: false,
  },
  {
    name: 'Growth',
    price: '$1,800',
    cadence: '/ month',
    tagline: 'For Series A–B sales teams closing 2–4 enterprise deals monthly.',
    features: [
      'Up to 4 questionnaires / month',
      '24-hour SLA with dedicated GRC Lead',
      'Living Policy Vault synced to updates',
      'Gap mitigation language & escalation',
    ],
    cta: 'Choose Growth',
    tierValue: '$1,800/mo Growth Retainer',
    primary: true,
  },
  {
    name: 'Scale',
    price: '$3,500',
    cadence: '/ month',
    tagline: 'Unlimited deal velocity for high-growth security-first orgs.',
    features: [
      'Unlimited questionnaires & portals',
      '12-hour priority SLA (AMER/EMEA/UAE)',
      'Custom Trust Center & sub-processor pack',
      'Dedicated fractional GRC Architect',
    ],
    cta: 'Choose Scale',
    tierValue: '$3,500/mo Scale Retainer',
    primary: false,
  },
];

const FAQ_ITEMS = [
  {
    question: 'Why Attesto instead of Conveyor, HyperComply, or an internal GRC team?',
    answer:
      'Legacy tools give your engineers another SaaS portal to manage and still leave them writing edge-case answers. Attesto combines deterministic BM25 policy retrieval with a named GRC Lead who verifies every flagged control and delivers a signed-off buyer workbook in 24 hours—at a fraction of a full-time GRC hire.',
  },
  {
    question: 'How do you prevent hallucinated compliance claims?',
    answer:
      'Every drafted response is grounded in your uploaded Policy Vault via deterministic BM25 retrieval with mandatory section-level citations. If no policy covers a control or confidence drops below threshold, Attesto explicitly flags a Control Gap instead of guessing.',
  },
  {
    question: 'How do you handle outdated policies or conflicting evidence?',
    answer:
      'Policy Vault documents are version-tagged and timestamped. When conflicting or stale policy sections surface, the Confidence Triage step routes the item to human GRC review so your team confirms the authoritative control before anything reaches a buyer.',
  },
  {
    question: 'How does Attesto scale 100× without 100× GRC headcount?',
    answer:
      'Deterministic retrieval handles 75–85% of repetitive SIG Lite, CAIQ, and GDPR controls automatically with audit-ready citations, focusing human GRC review strictly on net-new gaps, regional regulatory clauses, and final executive sign-off.',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  onNavigate,
  onOpenAuditModal,
  onSubmitAudit,
  onLoadQuestionsToWorkbench,
  onOpenLegalModal,
}) => {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(STUDIO_SAMPLES[0].id);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [liveResult, setLiveResult] = useState<StudioSampleItem | null>(null);
  const [activeRegionTab, setActiveRegionTab] = useState<keyof typeof REGION_MATRIX>('AMER');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Inline Free 10-Q Audit Intake state
  const [intakeEmail, setIntakeEmail] = useState('');
  const [intakeCompany, setIntakeCompany] = useState('');
  const [intakeRegion, setIntakeRegion] = useState('AMER (SOC 2 / HIPAA)');
  const [intakeQuestions, setIntakeQuestions] = useState('');
  const [intakeConsent, setIntakeConsent] = useState(false);
  const [intakeError, setIntakeError] = useState('');
  const [submittedAudit, setSubmittedAudit] = useState<{
    request: AuditRequest;
    questionsText: string;
  } | null>(null);

  const queueItems = liveResult ? [liveResult, ...STUDIO_SAMPLES] : STUDIO_SAMPLES;
  const activeSample =
    queueItems.find((s) => s.id === selectedSampleId) ?? queueItems[0];
  const activeRegion = REGION_MATRIX[activeRegionTab];

  const handleRunCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;

    const [evaluated] = runRetrievalBatch(
      [
        {
          id: 'LIVE-01',
          domain: 'Live Synthetic Query',
          frameworkRef: 'BM25 Live',
          question: trimmed,
        },
      ],
      DEFAULT_POLICIES
    );

    const topCitation = evaluated.citations[0];
    const mapped: StudioSampleItem = {
      id: 'LIVE-01',
      shortTitle: trimmed.length > 28 ? `${trimmed.slice(0, 28)}…` : trimmed,
      domain: topCitation ? topCitation.policyTitle : 'Policy Vault Query',
      question: evaluated.question,
      confidence: evaluated.confidence,
      status: evaluated.status,
      draftAnswer: evaluated.draftAnswer,
      signOff: {
        approved: evaluated.status === 'High Confidence',
        label:
          evaluated.status === 'High Confidence'
            ? 'Auto-Matched · Ready for GRC Sign-Off'
            : evaluated.status === 'Needs Review'
            ? 'Partial Match · Routed to GRC Review'
            : 'Gap Flagged · Custom Mitigation Needed',
        timestamp: 'Live BM25 · Synthetic Vault (Acme Cloud)',
      },
      citation: topCitation
        ? {
            policyTitle: topCitation.policyTitle,
            sectionId: `${topCitation.policyTitle} (Score ${topCitation.score})`,
            version: topCitation.version,
            excerpt: topCitation.snippet,
          }
        : {
            policyTitle: 'Synthetic Policy Vault',
            sectionId: 'No direct policy match',
            version: 'v1.0',
            excerpt:
              'No synthetic policy section met the BM25 threshold. In production, a GRC Lead drafts a mitigation or requests updated evidence.',
          },
    };

    setLiveResult(mapped);
    setSelectedSampleId(mapped.id);
  };

  const handleInlineIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intakeEmail.trim() || !intakeEmail.includes('@') || !intakeCompany.trim()) {
      setIntakeError('Please enter a valid work email and company name.');
      return;
    }
    if (!intakeConsent) {
      setIntakeError('Please accept the Privacy Policy to submit your audit request.');
      return;
    }

    const questionsPayload =
      intakeQuestions.trim() ||
      'Do you enforce phishing-resistant MFA and SAML 2.0 SSO?\nHow is customer data encrypted at rest and in transit?';

    const created = onSubmitAudit({
      companyName: intakeCompany.trim(),
      workEmail: intakeEmail.trim(),
      questionnaireType: 'Inline 10-Q Audit',
      region: intakeRegion,
      selectedTier: 'Free 10-Question Audit',
      notes: questionsPayload,
    });

    setSubmittedAudit({ request: created, questionsText: questionsPayload });
    setIntakeError('');
    setIntakeEmail('');
    setIntakeCompany('');
    setIntakeQuestions('');
    setIntakeConsent(false);
  };

  return (
    <div className="bg-[#FAFAFA] text-[#111315]">
      {/* Hero + Interactive Attesto Studio Preview */}
      <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-20 bg-grid-pattern border-b border-[#E5E7EB]">
        <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-transparent to-[#FAFAFA] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#5E6266] mb-4">
              ENTERPRISE SECURITY DUE DILIGENCE
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#111315] leading-[1.06]">
              Turn questionnaires into{' '}
              <span className="font-editorial italic font-normal text-[1.08em] text-[#111315]">
                signed-off deals.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#5E6266] max-w-2xl mx-auto leading-relaxed">
              Close enterprise deals faster with automated security due diligence. Attesto turns security questionnaires, vendor assessments, and compliance evidence into verified, citation-backed responses.
            </p>

            {/* 3 Proof Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {['Evidence-backed answers', 'Human GRC verification', '24-hour turnaround'].map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5E7EB] text-xs font-medium text-[#111315] shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  {pill}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => onOpenAuditModal('Free 10-Question Audit')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#181A1C] hover:bg-black text-white font-semibold text-sm shadow-sm transition-colors"
              >
                Get your first 10 questions audited
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('workbench')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-neutral-50 text-[#111315] border border-[#E5E7EB] font-semibold text-sm shadow-sm transition-colors"
              >
                Explore the live product
              </button>
            </div>
          </div>

          {/* Interactive Attesto Studio Preview Window */}
          <div className="mt-12 rounded-xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
            {/* Window Chrome Bar */}
            <div className="px-4 py-2.5 bg-[#FAFAFA] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono text-[#111315] font-medium truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                  Live Interactive Demo · Synthetic Policy Vault (Acme Cloud)
                </span>
              </div>
              <button
                onClick={() => onNavigate('workbench')}
                className="text-[11px] font-mono font-semibold text-[#111315] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Open Full Workbench →
              </button>
            </div>

            {/* Interactive "Test your own question" Bar */}
            <form
              onSubmit={handleRunCustomQuestion}
              className="px-4 py-3 bg-white border-b border-[#E5E7EB] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <label htmlFor="studio-test-query" className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266] shrink-0">
                Test your own question:
              </label>
              <div className="flex-1 flex items-center gap-2">
                <input
                  id="studio-test-query"
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="e.g. Do you support SSO and SAML 2.0?"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-xs text-[#111315] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#181A1C]/15 focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  <Play className="w-3 h-3" />
                  Run
                </button>
              </div>
            </form>

            {/* 3-Column Split-Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB]">
              {/* Left Rail: Queue */}
              <div className="lg:col-span-3 bg-white">
                <div className="px-4 py-2.5 border-b border-[#E5E7EB] flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266] font-semibold">
                    Queue ({queueItems.length} {queueItems.length === 1 ? 'item' : 'items'})
                  </span>
                  <span className="text-[11px] font-mono text-[#5E6266]">SIG / GDPR</span>
                </div>
                <div className="divide-y divide-[#E5E7EB]">
                  {queueItems.map((sample) => {
                    const isActive = sample.id === activeSample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setSelectedSampleId(sample.id)}
                        className={`w-full text-left px-4 py-3 transition-colors border-l-2 ${
                          isActive
                            ? 'bg-[#FAFAFA] border-l-[#181A1C]'
                            : 'bg-white border-l-transparent hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#111315]">
                            {sample.id}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${
                              sample.status === 'High Confidence'
                                ? 'bg-emerald-50 text-emerald-700'
                                : sample.status === 'Needs Review'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {sample.confidence}%
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-medium text-[#111315] truncate">
                          {sample.shortTitle}
                        </div>
                        <div className="text-[11px] text-[#5E6266] truncate">{sample.domain}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center Pane: Draft & Sign-Off */}
              <div className="lg:col-span-5 p-5 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-neutral-100 border border-[#E5E7EB] text-[#111315]">
                        {activeSample.id}
                      </span>
                      <span className="text-xs text-[#5E6266]">{activeSample.domain}</span>
                    </div>

                    {activeSample.status === 'High Confidence' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        {activeSample.confidence}% High Confidence
                      </span>
                    ) : activeSample.status === 'Needs Review' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        <AlertTriangle className="w-3 h-3" />
                        {activeSample.confidence}% Needs Review
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                        <AlertTriangle className="w-3 h-3" />
                        {activeSample.confidence}% Gap Detected
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-[#111315] leading-snug">
                    {activeSample.question}
                  </p>

                  <div className="mt-4">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#5E6266] mb-1.5">
                      Drafted Compliance Response
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] text-xs text-[#111315] leading-relaxed">
                      {activeSample.draftAnswer}
                    </div>
                  </div>
                </div>

                {/* Human GRC Sign-Off Stamp */}
                <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className={`w-4 h-4 ${
                        activeSample.signOff.approved ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#111315]">
                        {activeSample.signOff.label}
                      </div>
                      <div className="text-[11px] font-mono text-[#5E6266]">
                        {activeSample.signOff.timestamp}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                      activeSample.signOff.approved
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {activeSample.signOff.approved ? 'Signed Off' : 'Triage'}
                  </span>
                </div>
              </div>

              {/* Right Rail: Policy Vault Citation */}
              <div className="lg:col-span-4 p-5 bg-[#FAFAFA] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266] font-semibold">
                      Policy Vault Citation
                    </span>
                    <span className="text-[11px] font-mono text-[#5E6266]">
                      {activeSample.citation.version}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#111315]">
                      <BookOpen className="w-3.5 h-3.5 text-[#5E6266]" />
                      <span>{activeSample.citation.sectionId}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#5E6266] mt-0.5">
                      Source: {activeSample.citation.policyTitle}
                    </div>
                    <p className="mt-3 text-xs text-[#111315] leading-relaxed border-l-2 border-l-[#181A1C] pl-3 bg-neutral-50 py-2 pr-2 rounded-r">
                      {activeSample.citation.excerpt}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#5E6266]">
                  <span className="font-mono">Deterministic BM25 + Human GRC</span>
                  <button
                    onClick={() => onNavigate('workbench')}
                    className="font-semibold text-[#111315] hover:underline"
                  >
                    Try in Workbench →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Hairline Pipeline */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-2">
              Pipeline Architecture
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              Deterministic retrieval with human GRC accountability.
            </h2>
          </div>
          <button
            onClick={() => onNavigate('workbench')}
            className="text-xs font-semibold text-[#111315] hover:underline inline-flex items-center gap-1 self-start md:self-auto"
          >
            Inspect live pipeline in Workbench
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] border border-[#E5E7EB] bg-white rounded-xl overflow-hidden">
          {PIPELINE_STEPS.map((item) => (
            <div key={item.step} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-[#111315]">{item.step}</span>
                  <span className="text-[11px] font-mono text-[#5E6266]">{item.spec}</span>
                </div>
                <h3 className="text-base font-semibold text-[#111315]">{item.title}</h3>
                <p className="mt-2 text-xs text-[#5E6266] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Regional Compliance Matrix */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-2">
              Regional Compliance Matrix
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              Built for regional procurement boards.
            </h2>
          </div>

          <div className="inline-flex border border-[#E5E7EB] rounded-lg bg-white p-1 self-start md:self-auto">
            {(Object.keys(REGION_MATRIX) as Array<keyof typeof REGION_MATRIX>).map((code) => (
              <button
                key={code}
                onClick={() => setActiveRegionTab(code)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors ${
                  activeRegionTab === code
                    ? 'bg-[#181A1C] text-white'
                    : 'text-[#5E6266] hover:text-[#111315]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-[#E5E7EB] rounded-xl bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E7EB] bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266]">
                {activeRegion.label}
              </span>
              <h3 className="text-lg font-bold text-[#111315] mt-0.5">{activeRegion.headline}</h3>
            </div>
            <button
              onClick={() => onOpenAuditModal(`Free 10-Q Audit (${activeRegionTab})`)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
            >
              Request Free 10-Q Audit ({activeRegionTab})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <dl className="divide-y divide-[#E5E7EB]">
            <div className="grid grid-cols-1 md:grid-cols-12 px-6 py-4 gap-2 md:gap-6 items-start">
              <dt className="md:col-span-3 text-xs font-mono uppercase tracking-wider text-[#5E6266] pt-0.5">
                Frameworks
              </dt>
              <dd className="md:col-span-9 flex flex-wrap gap-2">
                {activeRegion.frameworks.map((fw) => (
                  <span
                    key={fw}
                    className="px-2.5 py-1 rounded bg-[#FAFAFA] border border-[#E5E7EB] text-xs font-mono text-[#111315]"
                  >
                    {fw}
                  </span>
                ))}
              </dd>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 px-6 py-4 gap-2 md:gap-6">
              <dt className="md:col-span-3 text-xs font-mono uppercase tracking-wider text-[#5E6266]">
                Client Input
              </dt>
              <dd className="md:col-span-9 text-sm text-[#111315]">{activeRegion.input}</dd>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 px-6 py-4 gap-2 md:gap-6">
              <dt className="md:col-span-3 text-xs font-mono uppercase tracking-wider text-[#5E6266]">
                Deliverable Output
              </dt>
              <dd className="md:col-span-9 text-sm text-[#111315]">{activeRegion.output}</dd>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 px-6 py-4 gap-2 md:gap-6">
              <dt className="md:col-span-3 text-xs font-mono uppercase tracking-wider text-[#5E6266]">
                SLA
              </dt>
              <dd className="md:col-span-9 text-sm font-medium text-[#111315]">
                {activeRegion.sla}
              </dd>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 px-6 py-4 gap-2 md:gap-6 bg-[#FAFAFA]/60">
              <dt className="md:col-span-3 text-xs font-mono uppercase tracking-wider text-emerald-700">
                Human Sign-Off Accountability
              </dt>
              <dd className="md:col-span-9 text-sm font-medium text-[#111315]">
                {activeRegion.accountability}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Enterprise Pricing Table */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="max-w-2xl mb-10">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-2">
            Pricing
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
            Start with a Free 10-Q Audit. Scale as deals close.
          </h2>
          <p className="mt-2 text-sm text-[#5E6266]">
            Transparent turnaround SLAs with named GRC accountability and zero long-term lock-in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border border-[#E5E7EB] divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB] bg-white rounded-xl overflow-hidden">
          {PRICING_TIERS.map((tier) => (
            <div key={tier.name} className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-[#111315]">{tier.name}</h3>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight text-[#111315]">
                    {tier.price}
                  </span>
                  <span className="text-xs font-mono text-[#5E6266]">{tier.cadence}</span>
                </div>
                <p className="mt-2.5 text-xs text-[#5E6266] leading-relaxed">{tier.tagline}</p>

                <ul className="mt-5 pt-5 border-t border-[#E5E7EB] space-y-2.5">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-[#5E6266]">
                      <Check className="w-3.5 h-3.5 text-[#111315] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onOpenAuditModal(tier.tierValue)}
                className={`mt-7 w-full py-2.5 px-4 rounded-lg font-semibold text-xs transition-colors ${
                  tier.primary
                    ? 'bg-[#181A1C] hover:bg-black text-white'
                    : 'bg-white hover:bg-neutral-50 text-[#111315] border border-[#E5E7EB]'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Security & Data Handling Architecture */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="max-w-2xl mb-10">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-2">
            Security &amp; Data Handling
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
            Built for sensitive compliance evidence.
          </h2>
          <p className="mt-2 text-sm text-[#5E6266]">
            Clear architectural controls and transparent posture—never overclaiming third-party
            attestations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E5E7EB] divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] bg-white rounded-xl overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#5E6266] mb-3">
              <Lock className="w-4 h-4 text-[#111315]" />
              <span>Encryption</span>
            </div>
            <h3 className="text-base font-semibold text-[#111315]">
              AES-256 at rest · TLS 1.3 in transit
            </h3>
            <p className="mt-2 text-xs text-[#5E6266] leading-relaxed">
              Managed policy vaults and questionnaire payloads are encrypted at rest with AES-256
              and transmitted exclusively over TLS 1.3 with strict HSTS enforcement.
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#5E6266] mb-3">
              <EyeOff className="w-4 h-4 text-[#111315]" />
              <span>Zero Model Training</span>
            </div>
            <h3 className="text-base font-semibold text-[#111315]">
              Never used to train AI models
            </h3>
            <p className="mt-2 text-xs text-[#5E6266] leading-relaxed">
              Your SOC 2 reports, internal policies, and buyer questionnaires are strictly excluded
              from foundation model training or cross-customer retrieval indexes.
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#5E6266] mb-3">
              <Database className="w-4 h-4 text-[#111315]" />
              <span>Tenant Isolation &amp; Purge</span>
            </div>
            <h3 className="text-base font-semibold text-[#111315]">
              Isolated vaults · 30-day / on-demand purge
            </h3>
            <p className="mt-2 text-xs text-[#5E6266] leading-relaxed">
              Each organization operates in an isolated Policy Vault. Trial audit artifacts purge
              automatically after 30 days, or immediately upon request to{' '}
              <a href="mailto:hello@attesto.ai" className="text-[#111315] underline">
                hello@attesto.ai
              </a>
              .
            </p>
          </div>
        </div>

        {/* Frameworks Supported vs. Current Attestation */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 border border-[#E5E7EB] divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] bg-white rounded-xl overflow-hidden">
          <div className="p-6">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266] mb-2">
              Frameworks Supported (Customer Mapping)
            </div>
            <p className="text-xs text-[#5E6266] leading-relaxed mb-3">
              Attesto ingests, maps, and cites your evidence across major enterprise and regional
              due diligence frameworks:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'SOC 2 Type II',
                'ISO/IEC 27001:2022',
                'SIG Lite / Core',
                'CAIQ v4',
                'GDPR Art. 28/33',
                'UAE PDPL',
                'HIPAA',
                'DORA',
              ].map((fw) => (
                <span
                  key={fw}
                  className="px-2 py-0.5 rounded bg-[#FAFAFA] border border-[#E5E7EB] text-[11px] font-mono text-[#111315]"
                >
                  {fw}
                </span>
              ))}
            </div>
          </div>

          <div className="p-6 bg-[#FAFAFA]/60">
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 mb-2">
              Current Attestation &amp; Posture
            </div>
            <p className="text-xs text-[#111315] leading-relaxed">
              <strong>Transparent disclosure:</strong> Attesto operates with AES-256 / TLS 1.3
              controls, mutual NDA protection, and zero model training from day one. Formal
              third-party SOC 2 Type II attestation for the Attesto platform is on our 2026
              roadmap—we never claim a third-party certification before the audit report is issued.
            </p>
          </div>
        </div>
      </section>

      {/* Why Attesto Scales + Buyer / YC FAQ */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-2">
              Why Attesto Scales
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111315]">
              Software-leveraged due diligence, not a body shop.
            </h2>
            <p className="mt-3 text-sm text-[#5E6266] leading-relaxed">
              Pure SaaS portals still dump 200-row spreadsheets on your engineers. Pure consulting
              agencies bill hourly and break at scale. Attesto pairs a deterministic BM25 retrieval
              engine with human GRC verification only where judgment matters.
            </p>

            <div className="mt-6 border border-[#E5E7EB] rounded-xl bg-white divide-y divide-[#E5E7EB] overflow-hidden">
              <div className="p-4 flex items-center justify-between text-xs">
                <span className="font-mono text-[#5E6266]">75–85% Controls</span>
                <span className="font-semibold text-[#111315]">
                  Deterministic BM25 + Section Citations
                </span>
              </div>
              <div className="p-4 flex items-center justify-between text-xs">
                <span className="font-mono text-[#5E6266]">15–25% Edge Cases</span>
                <span className="font-semibold text-[#111315]">
                  Named GRC Lead Triage &amp; Mitigations
                </span>
              </div>
              <div className="p-4 flex items-center justify-between text-xs bg-[#FAFAFA]">
                <span className="font-mono text-emerald-700">Result</span>
                <span className="font-semibold text-[#111315]">
                  24h SLA · 100× Deal Velocity
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5E6266] mb-3">
              Buyer &amp; Diligence FAQ
            </div>
            <div className="border border-[#E5E7EB] rounded-xl bg-white divide-y divide-[#E5E7EB] overflow-hidden">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAFAFA] transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm font-semibold text-[#111315]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5E6266] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs text-[#5E6266] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Founder & Contact Band */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-[#181A1C] text-white flex items-center justify-center font-mono text-sm font-bold shrink-0">
              PM
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266]">
                Founder &amp; Direct Contact
              </div>
              <h3 className="text-base font-bold text-[#111315] mt-0.5">
                Prasad Mhatre — Founder, Attesto
              </h3>
              <p className="mt-1 text-xs text-[#5E6266] max-w-2xl leading-relaxed">
                Building automated security due diligence workflows for B2B software teams closing
                enterprise deals across AMER, EMEA, UAE, and APAC.
              </p>
            </div>
          </div>
          <a
            href="mailto:hello@attesto.ai"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-neutral-100 text-xs font-mono font-semibold text-[#111315] shrink-0 self-start md:self-auto transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            hello@attesto.ai
          </a>
        </div>
      </section>

      {/* Inline Free 10-Question Audit Intake Form */}
      <section
        id="inline-audit-intake"
        className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAFAFA] border-b lg:border-b-0 lg:border-r border-[#E5E7EB] flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] text-[11px] font-mono text-[#111315] mb-4">
                  <Sparkles className="w-3 h-3 text-emerald-700" />
                  Free 10-Question Audit · 24h SLA
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#111315]">
                  Test Attesto on your live buyer questions.
                </h2>
                <p className="mt-2.5 text-xs text-[#5E6266] leading-relaxed">
                  Paste up to 10 security questions below. We&apos;ll save your intake, let you
                  run them immediately in the Live Workbench against our synthetic Policy Vault,
                  and follow up within 24 hours with human GRC verification.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E5E7EB] space-y-2 text-xs text-[#5E6266]">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Zero model training on your questions</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Instant 1-click load into Live Workbench</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8">
              {submittedAudit ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-emerald-900">
                        Audit Request Saved —{' '}
                        <span className="font-mono">{submittedAudit.request.id}</span>
                      </p>
                      <p className="text-xs text-emerald-800 leading-relaxed">
                        Logged for <strong>{submittedAudit.request.companyName}</strong> (
                        {submittedAudit.request.workEmail}). Your request is stored in local
                        audit history.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onLoadQuestionsToWorkbench(submittedAudit.questionsText)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold transition-colors"
                    >
                      Load these questions into Live Workbench →
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedAudit(null)}
                      className="px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-neutral-50 text-xs font-semibold text-[#111315] transition-colors"
                    >
                      Submit another batch
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleInlineIntakeSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="intake-email"
                        className="block text-xs font-medium text-[#111315] mb-1"
                      >
                        Work Email *
                      </label>
                      <input
                        id="intake-email"
                        type="email"
                        required
                        value={intakeEmail}
                        onChange={(e) => setIntakeEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-xs text-[#111315] focus:outline-none focus:ring-2 focus:ring-[#181A1C]/15 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="intake-company"
                        className="block text-xs font-medium text-[#111315] mb-1"
                      >
                        Company *
                      </label>
                      <input
                        id="intake-company"
                        type="text"
                        required
                        value={intakeCompany}
                        onChange={(e) => setIntakeCompany(e.target.value)}
                        placeholder="Acme Cloud Inc."
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-xs text-[#111315] focus:outline-none focus:ring-2 focus:ring-[#181A1C]/15 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="intake-region"
                      className="block text-xs font-medium text-[#111315] mb-1"
                    >
                      Target Compliance Region
                    </label>
                    <select
                      id="intake-region"
                      value={intakeRegion}
                      onChange={(e) => setIntakeRegion(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-xs text-[#111315] focus:outline-none focus:ring-2 focus:ring-[#181A1C]/15 focus:bg-white"
                    >
                      <option value="AMER (SOC 2 / HIPAA)">AMER (SOC 2 / HIPAA)</option>
                      <option value="EMEA (GDPR / ISO 27001 / DORA)">
                        EMEA (GDPR / ISO 27001 / DORA)
                      </option>
                      <option value="UAE & GCC (PDPL / ADHICS)">UAE &amp; GCC (PDPL / ADHICS)</option>
                      <option value="APAC (MAS TRM / PDPA)">APAC (MAS TRM / PDPA)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="intake-questions"
                      className="block text-xs font-medium text-[#111315] mb-1"
                    >
                      Sample Questions (one per line)
                    </label>
                    <textarea
                      id="intake-questions"
                      rows={4}
                      value={intakeQuestions}
                      onChange={(e) => setIntakeQuestions(e.target.value)}
                      placeholder={
                        '1. Do you enforce phishing-resistant MFA and SAML 2.0 SSO?\n2. How is customer data encrypted at rest and in transit?\n3. What is your breach notification SLA under GDPR / PDPL?'
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-xs font-mono text-[#111315] focus:outline-none focus:ring-2 focus:ring-[#181A1C]/15 focus:bg-white"
                    />
                  </div>

                  <div className="flex items-start gap-2">
                    <input
                      id="intake-consent"
                      type="checkbox"
                      checked={intakeConsent}
                      onChange={(e) => setIntakeConsent(e.target.checked)}
                      className="mt-0.5 rounded border-neutral-300 text-[#181A1C] focus:ring-[#181A1C]"
                    />
                    <label htmlFor="intake-consent" className="text-xs text-[#5E6266]">
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegalModal('privacy')}
                        className="text-[#111315] underline hover:no-underline"
                      >
                        Privacy Policy
                      </button>{' '}
                      (zero model training &amp; 30-day purge rights).
                    </label>
                  </div>

                  {intakeError && (
                    <p className="text-xs text-rose-700 font-medium">{intakeError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold transition-colors"
                  >
                    Submit Free 10-Q Audit
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
