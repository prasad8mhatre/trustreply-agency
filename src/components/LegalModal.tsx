import React, { useEffect } from 'react';
import { X, ShieldCheck, FileText, Lock } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms';

interface LegalModalProps {
  isOpen: boolean;
  initialTab: LegalDocType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ isOpen, initialTab, onClose }) => {
  const [activeTab, setActiveTab] = React.useState<LegalDocType>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-[#FAFAFA]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#181A1C] flex items-center justify-center">
              {activeTab === 'privacy' ? (
                <Lock className="w-4 h-4 text-white" />
              ) : (
                <FileText className="w-4 h-4 text-white" />
              )}
            </div>
            <div>
              <h3 id="legal-modal-title" className="text-base font-semibold text-[#111315]">
                {activeTab === 'privacy' ? 'Privacy Policy & Data Handling' : 'Terms of Service & NDA'}
              </h3>
              <p className="text-xs font-mono text-[#5E6266]">
                Effective 2026 · Attesto Security Due Diligence Platform
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close legal modal"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-[#111315] hover:bg-neutral-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-3 pb-0 border-b border-neutral-200 bg-white flex items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'privacy'
                ? 'border-[#181A1C] text-[#111315]'
                : 'border-transparent text-[#5E6266] hover:text-[#111315]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'terms'
                ? 'border-[#181A1C] text-[#111315]'
                : 'border-transparent text-[#5E6266] hover:text-[#111315]'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#5E6266] leading-relaxed">
          {activeTab === 'privacy' ? (
            <>
              <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p className="text-emerald-900">
                  <strong>Zero Model Training Guarantee:</strong> Customer security policies,
                  questionnaires, and audit artifacts are never used to train foundation models or
                  shared across tenant boundaries.
                </p>
              </div>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">1. Data We Collect</h4>
                <p>
                  When you submit a Free 10-Question Audit or use Attesto, we collect only the work
                  email, company name, target compliance region, and questionnaire text or policy
                  excerpts you explicitly provide. In the browser-based Live Workbench, sample data
                  and intake drafts are stored locally in your browser&apos;s{' '}
                  <code className="font-mono text-[#111315]">localStorage</code> unless you export
                  them or initiate a managed engagement.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">
                  2. Encryption, Isolation &amp; Retention
                </h4>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    <strong>Encryption:</strong> All managed customer vaults use AES-256 encryption
                    at rest and TLS 1.3 in transit.
                  </li>
                  <li>
                    <strong>Tenant Isolation:</strong> Each customer&apos;s Policy Vault and
                    questionnaire history are logically isolated per tenant.
                  </li>
                  <li>
                    <strong>30-Day &amp; On-Demand Purge:</strong> Audit intake artifacts are
                    purged automatically after 30 days for trial engagements, or immediately upon
                    written request to{' '}
                    <a href="mailto:hello@attesto.ai" className="text-[#111315] underline">
                      hello@attesto.ai
                    </a>
                    .
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">
                  3. Your Deletion &amp; Access Rights (GDPR / CCPA / UAE PDPL)
                </h4>
                <p>
                  You may request access, export, correction, or complete deletion of your audit
                  records at any time by emailing{' '}
                  <a href="mailto:hello@attesto.ai" className="text-[#111315] underline">
                    hello@attesto.ai
                  </a>
                  . Deletion requests are fulfilled within 48 hours.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">
                  1. Scope of Platform &amp; GRC Review
                </h4>
                <p>
                  Attesto provides automated security questionnaire retrieval (BM25 policy
                  matching) paired with human GRC verification for paid engagements. The Live
                  Workbench uses a synthetic Policy Vault (Acme Cloud) for interactive evaluation.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">
                  2. Mutual NDA &amp; Confidentiality
                </h4>
                <p>
                  All questionnaires, SOC 2 / ISO 27001 artifacts, and architecture documents shared
                  for Free 10-Question Audits or paid retainers are treated as strictly confidential
                  information. Standard mutual NDA terms apply upon request prior to uploading
                  non-public documentation.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">
                  3. Customer Responsibility &amp; Sign-Off
                </h4>
                <p>
                  Attesto grounds every response in customer-provided policies and flags control
                  gaps explicitly. Final submission of vendor questionnaires to third-party buyers
                  remains under your organization&apos;s authority and sign-off.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[#111315]">4. Contact</h4>
                <p>
                  Questions regarding these terms or enterprise DPAs can be directed to{' '}
                  <a href="mailto:hello@attesto.ai" className="text-[#111315] underline">
                    hello@attesto.ai
                  </a>
                  .
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-neutral-200 bg-[#FAFAFA] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#5E6266]">hello@attesto.ai</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
