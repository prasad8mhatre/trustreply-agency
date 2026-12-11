import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Upload,
  FileSpreadsheet,
  Printer,
  Settings,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BookOpen,
  Sparkles,
  Search,
  ClipboardPaste,
  RotateCcw,
  X,
  Check,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { ApiSettings, PolicyDoc, QuestionnaireItem } from '../types';
import {
  exportQuestionnaireCSV,
  parsePlainQuestions,
  parseQuestionnaireCSV,
  runRetrievalBatch,
} from '../engine/retrieval';
import { enhanceAnswerWithLLM } from '../engine/llm';
import { DEFAULT_QUESTIONNAIRE, RawQuestionSeed } from '../data/questionnaire';
import { DEFAULT_POLICIES } from '../data/policies';
import { PolicyVaultPanel } from './PolicyVaultPanel';
import { PrintReport } from './PrintReport';

interface WorkbenchViewProps {
  policies: PolicyDoc[];
  onSetPolicies: (policies: PolicyDoc[]) => void;
  items: QuestionnaireItem[];
  onSetItems: (items: QuestionnaireItem[]) => void;
  apiSettings: ApiSettings;
  onSaveApiSettings: (settings: ApiSettings) => void;
}

type FilterTab = 'all' | 'needs_review' | 'approved' | 'gaps';
type WorkbenchTab = 'questionnaire' | 'vault';

const ENGAGEMENT_META_KEY = 'attesto_engagement_meta_v1';

interface EngagementMeta {
  clientCompany: string;
  reviewerName: string;
  engagementRef: string;
}

const DEFAULT_ENGAGEMENT_META: EngagementMeta = {
  clientCompany: 'Acme Cloud Inc.',
  reviewerName: 'A. Vance (GRC Lead)',
  engagementRef: 'NDA-2026-SIG-041',
};

export const WorkbenchView: React.FC<WorkbenchViewProps> = ({
  policies,
  onSetPolicies,
  items,
  onSetItems,
  apiSettings,
  onSaveApiSettings,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('questionnaire');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [engagementMeta, setEngagementMeta] = useState<EngagementMeta>(() => {
    try {
      const saved = localStorage.getItem(ENGAGEMENT_META_KEY);
      if (saved) {
        return { ...DEFAULT_ENGAGEMENT_META, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage read errors
    }
    return DEFAULT_ENGAGEMENT_META;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ENGAGEMENT_META_KEY, JSON.stringify(engagementMeta));
    } catch {
      // ignore storage quota errors
    }
  }, [engagementMeta]);

  const { clientCompany, reviewerName, engagementRef } = engagementMeta;
  const setReviewerName = (name: string) =>
    setEngagementMeta((prev) => ({ ...prev, reviewerName: name }));
  const [highlightedPolicyId, setHighlightedPolicyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() => items[0]?.id ?? null);

  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [draftSettings, setDraftSettings] = useState<ApiSettings>(apiSettings);

  const [enhancingId, setEnhancingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const csvInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // Stats
  const totalCount = items.length;
  const approvedCount = items.filter((i) => i.approved).length;
  const highCount = items.filter((i) => i.status === 'High Confidence').length;
  const reviewCount = items.filter((i) => i.status === 'Needs Review' && !i.approved).length;
  const gapCount = items.filter((i) => i.status === 'Gap Detected').length;
  const completionPct = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  // Filtered items
  const filteredItems = items.filter((item) => {
    if (filterTab === 'approved' && !item.approved) return false;
    if (filterTab === 'needs_review' && (item.approved || item.status === 'High Confidence'))
      return false;
    if (filterTab === 'gaps' && item.status !== 'Gap Detected') return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.draftAnswer.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedItem =
    filteredItems.find((i) => i.id === selectedId) ?? filteredItems[0] ?? null;

  // Actions
  const handleRerunEngine = () => {
    const seeds: RawQuestionSeed[] = items.map((i) => ({
      id: i.id,
      domain: i.domain,
      frameworkRef: i.frameworkRef ?? 'Custom',
      question: i.question,
    }));
    const updated = runRetrievalBatch(seeds, policies, items);
    onSetItems(updated);
    showToast('ok', `BM25 Retrieval Engine re-scored ${updated.length} questions against ${policies.length} policies.`);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseQuestionnaireCSV(text);
      if (parsed.length === 0) {
        showToast('err', 'Could not parse any questions from that CSV file.');
        return;
      }
      const scored = runRetrievalBatch(parsed, policies);
      onSetItems(scored);
      setActiveTab('questionnaire');
      setFilterTab('all');
      showToast('ok', `Imported & scored ${scored.length} questions from ${file.name}.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parsePlainQuestions(pasteText);
    if (parsed.length === 0) {
      showToast('err', 'Paste at least one question (6+ characters per line).');
      return;
    }
    const scored = runRetrievalBatch(parsed, policies);
    onSetItems(scored);
    setShowPasteModal(false);
    setPasteText('');
    setActiveTab('questionnaire');
    setFilterTab('all');
    showToast('ok', `Drafted answers for ${scored.length} custom questions.`);
  };

  const handleResetDemo = () => {
    onSetPolicies(DEFAULT_POLICIES);
    onSetItems(runRetrievalBatch(DEFAULT_QUESTIONNAIRE, DEFAULT_POLICIES));
    setFilterTab('all');
    setSearch('');
    showToast('ok', 'Restored 8 default policies and 15-question SIG Lite / CAIQ benchmark.');
  };

  const handleAnswerEdit = (id: string, value: string) => {
    onSetItems(
      items.map((item) =>
        item.id === id ? { ...item, draftAnswer: value } : item
      )
    );
  };

  const handleToggleApprove = (id: string) => {
    onSetItems(
      items.map((item) => {
        if (item.id !== id) return item;
        const nextApproved = !item.approved;
        return {
          ...item,
          approved: nextApproved,
          approvedBy: nextApproved ? reviewerName : undefined,
          approvedAt: nextApproved ? new Date().toISOString().slice(0, 16).replace('T', ' ') : undefined,
        };
      })
    );
  };

  const handleApproveAllHigh = () => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    let count = 0;
    onSetItems(
      items.map((item) => {
        if (item.status === 'High Confidence' && !item.approved) {
          count++;
          return { ...item, approved: true, approvedBy: reviewerName, approvedAt: now };
        }
        return item;
      })
    );
    showToast('ok', count > 0 ? `Signed off ${count} High Confidence answers.` : 'All High Confidence answers are already approved.');
  };

  const handleEnhanceLLM = async (item: QuestionnaireItem) => {
    if (!apiSettings.apiKey.trim()) {
      setDraftSettings(apiSettings);
      setShowSettingsModal(true);
      showToast('err', 'Add an OpenAI or OpenRouter API key in Settings to use LLM enhancement.');
      return;
    }
    setEnhancingId(item.id);
    try {
      const enhanced = await enhanceAnswerWithLLM(item, policies, apiSettings);
      onSetItems(
        items.map((row) =>
          row.id === item.id
            ? { ...row, draftAnswer: enhanced, llmEnhanced: true }
            : row
        )
      );
      showToast('ok', `Enhanced ${item.id} with ${apiSettings.provider.toUpperCase()}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'LLM enhancement failed.');
    } finally {
      setEnhancingId(null);
    }
  };

  const handleDownloadCSV = () => {
    const csv = exportQuestionnaireCSV(items, {
      clientCompany,
      reviewerName,
      engagementRef,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = clientCompany
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.download = `attesto-${slug || 'questionnaire'}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('ok', 'Downloaded completed CSV with engagement & sign-off metadata.');
  };

  const handleJumpToPolicy = (policyId: string) => {
    setHighlightedPolicyId(policyId);
    setActiveTab('vault');
  };

  const statusBadge = (item: QuestionnaireItem) => {
    if (item.status === 'High Confidence') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          High Confidence
        </span>
      );
    }
    if (item.status === 'Needs Review') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3" />
          Needs Review
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3 h-3" />
        Gap Detected
      </span>
    );
  };

  return (
    <>
      <PrintReport
        items={items}
        reviewerName={reviewerName}
        clientCompany={clientCompany}
        engagementRef={engagementRef}
      />

      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Toast */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2 ${
              toast.type === 'ok'
                ? 'bg-white border-emerald-200 text-emerald-700'
                : 'bg-white border-rose-200 text-rose-700'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Top Header & Sub-tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#111315] tracking-tight">
                Live Security Questionnaire Workbench
              </h1>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-neutral-100 text-[#111315] border border-neutral-200">
                BM25 Engine
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5E6266] mt-1">
              80% deterministic policy retrieval + 20% human GRC review &amp; sign-off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-neutral-100 border border-neutral-200 rounded-xl p-1">
              <button
                onClick={() => setActiveTab('questionnaire')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'questionnaire'
                    ? 'bg-white text-[#111315] shadow-sm border border-neutral-200'
                    : 'text-neutral-600 hover:text-[#111315]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#111315]" />
                Questionnaire ({totalCount})
              </button>
              <button
                onClick={() => {
                  setHighlightedPolicyId(null);
                  setActiveTab('vault');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'vault'
                    ? 'bg-white text-[#111315] shadow-sm border border-neutral-200'
                    : 'text-neutral-600 hover:text-[#111315]'
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#111315]" />
                Policy Vault ({policies.length})
              </button>
            </div>

            <button
              onClick={() => {
                setDraftSettings(apiSettings);
                setShowSettingsModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs sm:text-sm text-[#111315] transition-colors"
              title="Configure optional OpenAI / OpenRouter API key"
            >
              <Settings className="w-4 h-4 text-neutral-600" />
              <span>LLM Key</span>
              {apiSettings.apiKey && (
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
              )}
            </button>
          </div>
        </div>

        {/* Engagement & Sign-Off Bar */}
        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266] font-semibold">
              Engagement &amp; Sign-Off Accountability
            </span>
            <span className="text-[11px] font-mono text-emerald-700">
              Persisted to CSV &amp; Executive PDF
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-[#5E6266] mb-1">
                Client Company
              </label>
              <input
                type="text"
                value={clientCompany}
                onChange={(e) =>
                  setEngagementMeta((prev) => ({ ...prev, clientCompany: e.target.value }))
                }
                placeholder="e.g. Acme Cloud Inc."
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] text-xs sm:text-sm text-[#111315] focus:outline-none focus:border-[#111315] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#5E6266] mb-1">
                GRC Reviewer / Sign-Off Lead
              </label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. A. Vance (GRC Lead)"
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] text-xs sm:text-sm text-[#111315] focus:outline-none focus:border-[#111315] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-[#5E6266] mb-1">
                Engagement / NDA Ref
              </label>
              <input
                type="text"
                value={engagementRef}
                onChange={(e) =>
                  setEngagementMeta((prev) => ({ ...prev, engagementRef: e.target.value }))
                }
                placeholder="e.g. NDA-2026-SIG-041"
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] text-xs sm:text-sm text-[#111315] font-mono focus:outline-none focus:border-[#111315] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Progress & Metrics Card */}
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-600">
                  GRC Sign-Off Progress:{' '}
                  <span className="text-[#111315] font-semibold">
                    {approvedCount} / {totalCount} Approved ({completionPct}%)
                  </span>
                </span>
                <span className="font-mono text-neutral-500">Reviewer: {reviewerName}</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden">
                <div
                  className="h-full bg-[#181A1C] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                {highCount} High Conf
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
                {reviewCount} Review
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                {gapCount} Gaps
              </span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRerunEngine}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                Run Retrieval Engine
              </button>

              <input
                ref={csvInputRef}
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="hidden"
              />
              <button
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-200 text-[#111315] text-xs font-medium transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-neutral-600" />
                Upload CSV
              </button>

              <button
                onClick={() => setShowPasteModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-200 text-[#111315] text-xs font-medium transition-colors"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-neutral-600" />
                Paste Questions
              </button>

              <button
                onClick={handleApproveAllHigh}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-medium transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                Approve All High Conf
              </button>

              <button
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-600 hover:text-[#111315] text-xs font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-200 text-[#111315] text-xs font-semibold transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                Download CSV
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Sign-Off PDF
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Switch */}
        {activeTab === 'vault' ? (
          <PolicyVaultPanel
            policies={policies}
            onAddPolicy={(p) => {
              onSetPolicies([p, ...policies]);
              showToast('ok', `Added "${p.title}" to Policy Vault. Click "Run Retrieval Engine" to re-score.`);
            }}
            onUpdatePolicy={(p) => {
              onSetPolicies(policies.map((old) => (old.id === p.id ? p : old)));
              showToast('ok', `Updated "${p.title}".`);
            }}
            onDeletePolicy={(id) => {
              onSetPolicies(policies.filter((p) => p.id !== id));
              showToast('ok', 'Removed policy from vault.');
            }}
            highlightedPolicyId={highlightedPolicyId}
          />
        ) : (
          <div className="space-y-4">
            {/* Filter Tabs + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 bg-neutral-100 border border-neutral-200 rounded-xl p-1">
                {(
                  [
                    { id: 'all', label: `All (${totalCount})` },
                    {
                      id: 'needs_review',
                      label: `Needs Review (${items.filter((i) => !i.approved && i.status !== 'High Confidence').length})`,
                    },
                    { id: 'approved', label: `Approved (${approvedCount})` },
                    { id: 'gaps', label: `Gaps (${gapCount})` },
                  ] as { id: FilterTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      filterTab === tab.id
                        ? 'bg-white text-[#111315] shadow-sm border border-neutral-200'
                        : 'text-neutral-600 hover:text-[#111315]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter questions or answers..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs sm:text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
                />
              </div>
            </div>

            {/* Question List + Sticky Right Evidence Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                {filteredItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`p-5 rounded-2xl border bg-white shadow-sm transition-all cursor-pointer ${
                        isSelected
                          ? 'border-l-2 border-l-[#181A1C] border-[#111315]/30 ring-1 ring-[#181A1C]/10'
                          : item.approved
                          ? 'border-emerald-200 ring-1 ring-emerald-100'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {/* Top Metadata Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-neutral-100 text-[#111315] border border-neutral-200">
                            {item.id}
                          </span>
                          <span className="text-xs font-medium text-[#111315]">{item.domain}</span>
                          {item.frameworkRef && (
                            <span className="text-[11px] font-mono text-neutral-500">
                              [{item.frameworkRef}]
                            </span>
                          )}
                          {statusBadge(item)}
                          {item.llmEnhanced && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-violet-50 text-violet-700 border border-violet-200">
                              <Sparkles className="w-2.5 h-2.5" />
                              LLM Polished
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-neutral-600">
                              Confidence: <strong className="text-[#111315]">{item.confidence}%</strong>
                            </span>
                            <div className="w-16 h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                              <div
                                className={`h-full ${
                                  item.confidence >= 72
                                    ? 'bg-emerald-600'
                                    : item.confidence >= 44
                                    ? 'bg-amber-500'
                                    : 'bg-rose-600'
                                }`}
                                style={{ width: `${item.confidence}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Question */}
                      <h3 className="text-sm sm:text-base font-semibold text-[#111315] mb-3 leading-snug">
                        {item.question}
                      </h3>

                      {/* Inline Editable Answer */}
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={item.draftAnswer}
                          onFocus={() => setSelectedId(item.id)}
                          onChange={(e) => handleAnswerEdit(item.id, e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 focus:border-[#111315] focus:bg-white text-xs sm:text-sm text-[#111315] leading-relaxed focus:outline-none transition-colors"
                        />
                      </div>

                      {/* Citations + Actions Footer */}
                      <div className="mt-3 pt-3 border-t border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-neutral-500 mr-1">Policy Citations:</span>
                          {item.citations.length > 0 ? (
                            item.citations.map((cite) => (
                              <button
                                key={cite.policyId}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleJumpToPolicy(cite.policyId);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-[11px] text-[#111315] transition-colors"
                                title={`Inspect ${cite.policyTitle} in Policy Vault`}
                              >
                                <BookOpen className="w-3 h-3 text-neutral-600" />
                                <span>
                                  {cite.policyTitle} ({cite.version})
                                </span>
                              </button>
                            ))
                          ) : (
                            <span className="text-[11px] text-rose-700 font-mono">
                              No matching policy found in Vault
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(item.id);
                              handleEnhanceLLM(item);
                            }}
                            disabled={enhancingId === item.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-medium text-[#111315] transition-colors disabled:opacity-60"
                          >
                            {enhancingId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-600" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                            )}
                            Enhance with LLM
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(item.id);
                              handleToggleApprove(item.id);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              item.approved
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-[#181A1C] hover:bg-black text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {item.approved ? 'Signed Off' : 'Approve & Sign Off'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredItems.length === 0 && (
                  <div className="p-10 text-center rounded-2xl bg-white border border-neutral-200 text-sm text-neutral-600">
                    No questions match the current filter.
                  </div>
                )}
              </div>

              {/* Sticky Right Evidence Inspector */}
              <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-[#FAFAFA] border-b border-[#E5E7EB] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#111315]" />
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111315]">
                      Evidence Inspector
                    </span>
                  </div>
                  {selectedItem && (
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#111315]">
                      {selectedItem.id}
                    </span>
                  )}
                </div>

                {selectedItem ? (
                  <div className="divide-y divide-[#E5E7EB]">
                    {/* Triage Status */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266]">
                          Triage Status
                        </span>
                        {statusBadge(selectedItem)}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5E6266]">BM25 Confidence</span>
                          <span className="font-mono font-bold text-[#111315]">
                            {selectedItem.confidence}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                          <div
                            className={`h-full ${
                              selectedItem.confidence >= 72
                                ? 'bg-emerald-600'
                                : selectedItem.confidence >= 44
                                ? 'bg-amber-500'
                                : 'bg-rose-600'
                            }`}
                            style={{ width: `${selectedItem.confidence}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-[11px]">
                        <span className="text-[#5E6266]">Sign-Off State</span>
                        {selectedItem.approved ? (
                          <span className="font-mono text-emerald-700 font-medium">
                            Signed off by {selectedItem.approvedBy || reviewerName}
                          </span>
                        ) : (
                          <span className="font-mono text-amber-700">Pending GRC Sign-Off</span>
                        )}
                      </div>
                    </div>

                    {/* Matched Policy Vault Excerpts */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#5E6266]">
                          Matched Policy Vault Excerpts
                        </span>
                        <span className="text-[11px] font-mono text-[#5E6266]">
                          {selectedItem.citations.length} cited
                        </span>
                      </div>

                      {selectedItem.citations.length > 0 ? (
                        <div className="space-y-3">
                          {selectedItem.citations.map((cite) => (
                            <div
                              key={cite.policyId}
                              className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] p-3 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-xs font-semibold text-[#111315]">
                                    {cite.policyTitle}
                                  </div>
                                  <div className="text-[11px] font-mono text-[#5E6266]">
                                    {cite.version}
                                  </div>
                                </div>
                                <span className="shrink-0 px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] font-mono text-[10px] font-semibold text-[#111315]">
                                  {cite.score}% match
                                </span>
                              </div>

                              <p className="text-xs text-[#111315] leading-relaxed border-l-2 border-l-[#181A1C] pl-2.5 bg-white py-2 pr-2 rounded-r">
                                {cite.snippet}
                              </p>

                              <button
                                onClick={() => handleJumpToPolicy(cite.policyId)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111315] hover:underline"
                              >
                                <BookOpen className="w-3 h-3" />
                                Open in Policy Vault
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-800 leading-relaxed">
                          No matching policy excerpt found in Policy Vault. Add a policy document or draft a custom GRC mitigation statement.
                        </div>
                      )}
                    </div>

                    {/* Quick Actions */}
                    <div className="p-4 bg-[#FAFAFA] flex flex-col gap-2">
                      <button
                        onClick={() => handleToggleApprove(selectedItem.id)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          selectedItem.approved
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-[#181A1C] hover:bg-black text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {selectedItem.approved ? 'Signed Off' : 'Approve & Sign Off'}
                      </button>

                      <button
                        onClick={() => handleEnhanceLLM(selectedItem)}
                        disabled={enhancingId === selectedItem.id}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-neutral-50 border border-[#E5E7EB] text-xs font-medium text-[#111315] transition-colors disabled:opacity-60"
                      >
                        {enhancingId === selectedItem.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-600" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                        )}
                        Enhance with LLM
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-[#5E6266]">
                    Select any question row to inspect matched Policy Vault excerpts and triage status.
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}
      </div>

      {/* Paste Questions Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111315]">Paste Custom Questions</h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="text-neutral-400 hover:text-[#111315]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePasteSubmit} className="p-5 space-y-4">
              <p className="text-xs text-neutral-600">
                Paste one security question per line. The BM25 engine will immediately score them
                against your Policy Vault.
              </p>
              <textarea
                rows={7}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={`Do you encrypt customer data at rest with AES-256?\nWhat is your breach notification SLA under GDPR?\nAre annual penetration tests performed by an independent firm?`}
                className="w-full px-3 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteModal(false)}
                  className="px-4 py-2 rounded-lg bg-white border border-neutral-200 text-xs text-[#111315] hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold"
                >
                  Import &amp; Run Engine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* API Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111315]">Workbench &amp; LLM Settings</h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-neutral-400 hover:text-[#111315]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSaveApiSettings(draftSettings);
                setShowSettingsModal(false);
                showToast('ok', 'Saved API settings to browser localStorage.');
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs text-neutral-600 mb-1">GRC Reviewer Name</label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Optional LLM Provider (BYOK in localStorage)
                </label>
                <select
                  value={draftSettings.provider}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      provider: e.target.value as 'openai' | 'openrouter',
                      model:
                        e.target.value === 'openrouter' ? 'openai/gpt-4o-mini' : 'gpt-4o-mini',
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                >
                  <option value="openai">OpenAI</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-neutral-600 mb-1">Model ID</label>
                <input
                  type="text"
                  value={draftSettings.model}
                  onChange={(e) => setDraftSettings({ ...draftSettings, model: e.target.value })}
                  placeholder="gpt-4o-mini"
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] font-mono focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-600 mb-1">API Key</label>
                <input
                  type="password"
                  value={draftSettings.apiKey}
                  onChange={(e) => setDraftSettings({ ...draftSettings, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] font-mono focus:outline-none focus:border-[#111315]"
                />
                <p className="text-[11px] text-neutral-500 mt-1">
                  Stored locally in your browser only. Never sent to any Attesto server.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-lg bg-white border border-neutral-200 text-xs text-[#111315] hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
