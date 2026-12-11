import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { AuditRequest } from '../types';

interface AuditModalProps {
  isOpen: boolean;
  initialTier?: string;
  onClose: () => void;
  savedRequests: AuditRequest[];
  onSubmitRequest: (req: Omit<AuditRequest, 'id' | 'submittedAt'>) => AuditRequest;
  onDeleteRequest: (id: string) => void;
  onLaunchWorkbench: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({
  isOpen,
  initialTier,
  onClose,
  savedRequests,
  onSubmitRequest,
  onDeleteRequest,
  onLaunchWorkbench,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [questionnaireType, setQuestionnaireType] = useState('SIG Lite / Core');
  const [region, setRegion] = useState('AMER (SOC 2 / HIPAA)');
  const [selectedTier, setSelectedTier] = useState(initialTier || 'Free 10-Question Audit');
  const [notes, setNotes] = useState('');
  const [confirmedRequest, setConfirmedRequest] = useState<AuditRequest | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedTier(initialTier || 'Free 10-Question Audit');
      setConfirmedRequest(null);
      setError('');
    }
  }, [isOpen, initialTier]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !workEmail.trim() || !workEmail.includes('@')) {
      setError('Please enter a valid company name and work email address.');
      return;
    }
    const created = onSubmitRequest({
      companyName: companyName.trim(),
      workEmail: workEmail.trim(),
      questionnaireType,
      region,
      selectedTier,
      notes: notes.trim(),
    });
    setConfirmedRequest(created);
    setCompanyName('');
    setWorkEmail('');
    setNotes('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#181A1C] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#111315]">
                {confirmedRequest ? 'Audit Request Confirmed' : 'Request Free 10-Question Audit'}
              </h3>
              <p className="text-xs text-neutral-600">
                24-hour turnaround • Cited answers + GRC sign-off
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-[#111315] hover:bg-neutral-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {confirmedRequest ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-emerald-800">
                    Intake Logged — Tracking ID: <span className="font-mono">{confirmedRequest.id}</span>
                  </p>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    Your 24-hour audit request for <strong className="text-[#111315]">{confirmedRequest.companyName}</strong> ({confirmedRequest.selectedTier}) has been saved. Our GRC lead will deliver your cited 10-question benchmark to{' '}
                    <span className="text-[#111315] font-mono font-medium">{confirmedRequest.workEmail}</span>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200">
                  <span className="text-neutral-500 block">Framework</span>
                  <span className="text-[#111315] font-medium">{confirmedRequest.questionnaireType}</span>
                </div>
                <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200">
                  <span className="text-neutral-500 block">Primary Region</span>
                  <span className="text-[#111315] font-medium">{confirmedRequest.region}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    onLaunchWorkbench();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#181A1C] hover:bg-black text-white font-semibold text-sm transition-colors"
                >
                  Test Live Workbench Now
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setConfirmedRequest(null)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-[#111315] text-sm font-medium transition-colors"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111315] mb-1.5">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Cloud Inc."
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111315] mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="security@acmecloud.io"
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111315] mb-1.5">
                    Questionnaire Format
                  </label>
                  <select
                    value={questionnaireType}
                    onChange={(e) => setQuestionnaireType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                  >
                    <option>SIG Lite / Core</option>
                    <option>CSA CAIQ v4</option>
                    <option>Custom Enterprise Excel / Portal</option>
                    <option>UAE ADHICS / PDPL Vendor Form</option>
                    <option>VSA / HECVAT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111315] mb-1.5">
                    Compliance Region
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                  >
                    <option>AMER (SOC 2 / HIPAA)</option>
                    <option>EMEA (GDPR / ISO 27001)</option>
                    <option>UAE & MENA (PDPL / ADHICS)</option>
                    <option>APAC (Singapore PDPA)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111315] mb-1.5">
                  Engagement Scope
                </label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                >
                  <option>Free 10-Question Audit</option>
                  <option>$750 Pilot (Single Questionnaire)</option>
                  <option>$1,800/mo Growth Retainer</option>
                  <option>$3,500/mo Scale Retainer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111315] mb-1.5">
                  Deal Deadline / Context (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., 140-question SIG Lite blocking a $90k enterprise close this Friday..."
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#181A1C] hover:bg-black text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Clock className="w-4 h-4" />
                Submit 24-Hour Audit Request
              </button>
            </form>
          )}

          {/* Saved submissions history */}
          {savedRequests.length > 0 && (
            <div className="pt-4 border-t border-neutral-200">
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Saved Submissions ({savedRequests.length})
                </h4>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {savedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-emerald-700 font-medium">{req.id}</span>
                        <span className="font-medium text-[#111315] truncate">{req.companyName}</span>
                        <span className="text-neutral-400">•</span>
                        <span className="text-neutral-600 truncate">{req.selectedTier}</span>
                      </div>
                      <p className="text-neutral-500 truncate mt-0.5">
                        {req.workEmail} • {req.region}
                      </p>
                    </div>
                    <button
                      onClick={() => onDeleteRequest(req.id)}
                      className="p-1 text-neutral-400 hover:text-rose-600 transition-colors shrink-0"
                      title="Remove saved request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
