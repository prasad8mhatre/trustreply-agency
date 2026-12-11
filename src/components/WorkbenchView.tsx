import React, { useState, useRef } from 'react';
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
  const [reviewerName, setReviewerName] = useState('A. Vance (GRC Lead)');
  const [highlightedPolicyId, setHighlightedPolicyId] = useState<string | null>(null);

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
    const csv = exportQuestionnaireCSV(items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trustreply-questionnaire-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('ok', 'Downloaded completed CSV with citations & sign-off metadata.');
  };

  const handleJumpToPolicy = (policyId: string) => {
    setHighlightedPolicyId(policyId);
    setActiveTab('vault');
  };

  const statusBadge = (item: QuestionnaireItem) => {
    if (item.status === 'High Confidence') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" />
          High Confidence
        </span>
      );
    }
    if (item.status === 'Needs Review') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <AlertTriangle className="w-3 h-3" />
          Needs Review
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30">
        <XCircle className="w-3 h-3" />
        Gap Detected
      </span>
    );
  };

  return (
    <>
      <PrintReport items={items} reviewerName={reviewerName} />

      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Toast */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl text-xs sm:text-sm font-medium flex items-center gap-2 ${
              toast.type === 'ok'
                ? 'bg-slate-900 border-emerald-500/50 text-emerald-200'
                : 'bg-slate-900 border-rose-500/50 text-rose-200'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Top Header & Sub-tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Live Security Questionnaire Workbench
              </h1>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                BM25 Engine
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              80% deterministic policy retrieval + 20% human GRC review & sign-off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-slate-900 border border-slate-800 rounded-xl p-1">
              <button
                onClick={() => setActiveTab('questionnaire')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'questionnaire'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Questionnaire ({totalCount})
              </button>
              <button
                onClick={() => {
                  setHighlightedPolicyId(null);
                  setActiveTab('vault');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'vault'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-4 h-4 text-cyan-400" />
                Policy Vault ({policies.length})
              </button>
            </div>

            <button
              onClick={() => {
                setDraftSettings(apiSettings);
                setShowSettingsModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm text-slate-300 transition-colors"
              title="Configure optional OpenAI / OpenRouter API key"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>LLM Key</span>
              {apiSettings.apiKey && (
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              )}
            </button>
          </div>
        </div>

        {/* Progress & Metrics Card */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">
                  GRC Sign-Off Progress:{' '}
                  <span className="text-white font-semibold">
                    {approvedCount} / {totalCount} Approved ({completionPct}%)
                  </span>
                </span>
                <span className="font-mono text-slate-400">Reviewer: {reviewerName}</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                {highCount} High Conf
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20">
                {reviewCount} Review
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20">
                {gapCount} Gaps
              </span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRerunEngine}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition-colors"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                Upload CSV
              </button>

              <button
                onClick={() => setShowPasteModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-cyan-400" />
                Paste Questions
              </button>

              <button
                onClick={handleApproveAllHigh}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 text-xs font-medium transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                Approve All High Conf
              </button>

              <button
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                Download CSV
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-xs font-semibold transition-colors"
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
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 border border-slate-800 rounded-xl p-1">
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
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter questions or answers..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Question List */}
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    item.approved
                      ? 'bg-slate-900/50 border-emerald-500/35'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                        {item.id}
                      </span>
                      <span className="text-xs font-medium text-slate-300">{item.domain}</span>
                      {item.frameworkRef && (
                        <span className="text-[11px] font-mono text-slate-500">
                          [{item.frameworkRef}]
                        </span>
                      )}
                      {statusBadge(item)}
                      {item.llmEnhanced && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-violet-500/15 text-violet-300 border border-violet-500/30">
                          <Sparkles className="w-2.5 h-2.5" />
                          LLM Polished
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400">
                          Confidence: <strong className="text-white">{item.confidence}%</strong>
                        </span>
                        <div className="w-16 h-1.5 rounded-full bg-slate-950 overflow-hidden">
                          <div
                            className={`h-full ${
                              item.confidence >= 72
                                ? 'bg-emerald-400'
                                : item.confidence >= 44
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                            }`}
                            style={{ width: `${item.confidence}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Question */}
                  <h3 className="text-sm sm:text-base font-semibold text-white mb-3 leading-snug">
                    {item.question}
                  </h3>

                  {/* Inline Editable Answer */}
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={item.draftAnswer}
                      onChange={(e) => handleAnswerEdit(item.id, e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 focus:border-emerald-500 text-xs sm:text-sm text-slate-200 leading-relaxed focus:outline-none"
                    />
                  </div>

                  {/* Citations + Actions Footer */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 mr-1">Policy Citations:</span>
                      {item.citations.length > 0 ? (
                        item.citations.map((cite) => (
                          <button
                            key={cite.policyId}
                            onClick={() => handleJumpToPolicy(cite.policyId)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-cyan-300 transition-colors"
                            title={`Inspect ${cite.policyTitle} in Policy Vault`}
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>
                              {cite.policyTitle} ({cite.version})
                            </span>
                          </button>
                        ))
                      ) : (
                        <span className="text-[11px] text-rose-400 font-mono">
                          No matching policy found in Vault
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleEnhanceLLM(item)}
                        disabled={enhancingId === item.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors disabled:opacity-60"
                      >
                        {enhancingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-400" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                        )}
                        Enhance with LLM
                      </button>

                      <button
                        onClick={() => handleToggleApprove(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          item.approved
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {item.approved ? 'Signed Off' : 'Approve & Sign Off'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredItems.length === 0 && (
                <div className="p-10 text-center rounded-2xl bg-slate-900/50 border border-slate-800 text-sm text-slate-400">
                  No questions match the current filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Paste Questions Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#0D1322] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Paste Custom Questions</h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePasteSubmit} className="p-5 space-y-4">
              <p className="text-xs text-slate-400">
                Paste one security question per line. The BM25 engine will immediately score them
                against your Policy Vault.
              </p>
              <textarea
                rows={7}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={`Do you encrypt customer data at rest with AES-256?\nWhat is your breach notification SLA under GDPR?\nAre annual penetration tests performed by an independent firm?`}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
                >
                  Import & Run Engine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* API Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0D1322] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Workbench & LLM Settings</h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white"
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
                <label className="block text-xs text-slate-400 mb-1">GRC Reviewer Name</label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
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
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="openai">OpenAI</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Model ID</label>
                <input
                  type="text"
                  value={draftSettings.model}
                  onChange={(e) => setDraftSettings({ ...draftSettings, model: e.target.value })}
                  placeholder="gpt-4o-mini"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">API Key</label>
                <input
                  type="password"
                  value={draftSettings.apiKey}
                  onChange={(e) => setDraftSettings({ ...draftSettings, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Stored locally in your browser only. Never sent to any TrustReply server.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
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
