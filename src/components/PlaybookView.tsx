import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  Copy,
  Check,
  Calculator,
  Mail,
  Linkedin,
  Briefcase,
  RotateCcw,
  TrendingUp,
  Clock,
  DollarSign,
} from 'lucide-react';
import { OUTREACH_TEMPLATES, PLAYBOOK_TASKS } from '../data/playbook';

const STORAGE_KEY = 'attesto_playbook_completed_v1';

export const PlaybookView: React.FC = () => {
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : ['d1-vault'];
    } catch {
      return [];
    }
  });

  const [activeTemplateId, setActiveTemplateId] = useState<'email' | 'linkedin' | 'upwork'>('email');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ROI Calculator State
  const [avgAcv, setAvgAcv] = useState(65000);
  const [questsPerQuarter, setQuestsPerQuarter] = useState(8);
  const [engHoursPerQuest, setEngHoursPerQuest] = useState(18);
  const [engHourlyRate, setEngHourlyRate] = useState(140);
  const [dealDelayDays, setDealDelayDays] = useState(16);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [completedIds]);

  const toggleTask = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const progressPct = Math.round((completedIds.length / PLAYBOOK_TASKS.length) * 100);

  const activeTemplate =
    OUTREACH_TEMPLATES.find((t) => t.id === activeTemplateId) ?? OUTREACH_TEMPLATES[0];

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  // ROI Math
  const annualQuests = questsPerQuarter * 4;
  const engHoursSavedPerYear = Math.round(annualQuests * engHoursPerQuest * 0.85);
  const engCostSaved = engHoursSavedPerYear * engHourlyRate;
  const attestoAnnualCost = 1800 * 12; // Growth Retainer benchmark
  const netSavings = engCostSaved - attestoAnnualCost;
  const roiMultiple = (engCostSaved / attestoAnnualCost).toFixed(1);
  const totalDealDaysSaved = annualQuests * Math.max(1, dealDelayDays - 1);
  const quarterlyArrAccelerated = Math.round(questsPerQuarter * avgAcv);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#5E6266]">
            Zero-to-One Agency Execution
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#111315] tracking-tight">
            14-Day GTM Playbook &amp; Deal-Velocity ROI
          </h1>
          <p className="text-sm text-[#5E6266] mt-1">
            Step-by-step sprint to land Customer #1, proven outbound scripts, and interactive ROI
            modeling for buyer calls.
          </p>
        </div>

        <button
          onClick={() => setCompletedIds([])}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs text-neutral-600 hover:text-[#111315] transition-colors self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Checklist
        </button>
      </div>

      {/* Top Grid: ROI Calculator + Outreach Scripts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* ROI Calculator */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center">
                <Calculator className="w-4 h-4 text-[#111315]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#111315]">Deal-Velocity ROI Calculator</h2>
                <p className="text-xs text-[#5E6266]">Benchmarked against $1,800/mo Growth Retainer</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-neutral-600">Average Enterprise Deal ACV</span>
                <span className="font-mono text-[#111315] font-semibold">
                  ${avgAcv.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={15000}
                max={250000}
                step={5000}
                value={avgAcv}
                onChange={(e) => setAvgAcv(Number(e.target.value))}
                className="w-full accent-[#181A1C]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-600">Questionnaires / Quarter</span>
                  <span className="font-mono text-[#111315] font-semibold">{questsPerQuarter}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={25}
                  step={1}
                  value={questsPerQuarter}
                  onChange={(e) => setQuestsPerQuarter(Number(e.target.value))}
                  className="w-full accent-[#181A1C]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-600">Eng Hours / Questionnaire</span>
                  <span className="font-mono text-[#111315] font-semibold">{engHoursPerQuest}h</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={40}
                  step={1}
                  value={engHoursPerQuest}
                  onChange={(e) => setEngHoursPerQuest(Number(e.target.value))}
                  className="w-full accent-[#181A1C]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-600">Loaded Eng Hourly Rate</span>
                  <span className="font-mono text-[#111315] font-semibold">${engHourlyRate}/hr</span>
                </div>
                <input
                  type="range"
                  min={75}
                  max={250}
                  step={5}
                  value={engHourlyRate}
                  onChange={(e) => setEngHourlyRate(Number(e.target.value))}
                  className="w-full accent-[#181A1C]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-neutral-600">Current Turnaround Delay</span>
                  <span className="font-mono text-[#111315] font-semibold">{dealDelayDays} days</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={30}
                  step={1}
                  value={dealDelayDays}
                  onChange={(e) => setDealDelayDays(Number(e.target.value))}
                  className="w-full accent-[#181A1C]"
                />
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-neutral-200">
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                <Clock className="w-3.5 h-3.5 text-[#111315]" />
                Eng Hours Reclaimed / Yr
              </div>
              <p className="mt-1 text-xl font-bold text-[#111315] font-mono">
                {engHoursSavedPerYear.toLocaleString()} hrs
              </p>
              <p className="text-[11px] text-neutral-600 mt-0.5">
                {totalDealDaysSaved} deal-days accelerated
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
                Gross Eng Cost Saved / Yr
              </div>
              <p className="mt-1 text-xl font-bold text-emerald-700 font-mono">
                ${engCostSaved.toLocaleString()}
              </p>
              <p className="text-[11px] text-neutral-600 mt-0.5">
                Net: {netSavings >= 0 ? `+$${netSavings.toLocaleString()}` : `-$${Math.abs(netSavings).toLocaleString()}`}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                <TrendingUp className="w-3.5 h-3.5 text-amber-700" />
                Pipeline Unblocked / Qtr
              </div>
              <p className="mt-1 text-xl font-bold text-[#111315] font-mono">
                ${quarterlyArrAccelerated.toLocaleString()}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] text-emerald-700 font-medium">Eng-Only ROI Multiple</div>
              <p className="mt-1 text-2xl font-bold text-emerald-700 font-mono">
                {roiMultiple}x
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-xs text-[#5E6266] leading-relaxed">
            <span className="font-mono font-semibold text-[#111315] uppercase tracking-wider text-[11px]">
              Agency Unit Economics:
            </span>{' '}
            Priced for <strong className="text-[#111315]">35–45% net agency margin</strong> after
            senior GRC Lead review, gap-mitigation drafting, and account QA—delivering finished,
            signed-off outcomes rather than unverified software outputs.
          </div>
        </div>

        {/* Outreach Templates */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#111315]">Copy-Ready Outreach Scripts</h2>
              <div className="flex bg-neutral-100 border border-neutral-200 rounded-xl p-1 gap-1">
                {[
                  { id: 'email' as const, label: 'Cold Email', icon: <Mail className="w-3.5 h-3.5" /> },
                  {
                    id: 'linkedin' as const,
                    label: 'LinkedIn DM',
                    icon: <Linkedin className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'upwork' as const,
                    label: 'Upwork',
                    icon: <Briefcase className="w-3.5 h-3.5" />,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTemplateId(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeTemplateId === tab.id
                        ? 'bg-white text-[#111315] shadow-sm border border-neutral-200'
                        : 'text-neutral-600 hover:text-[#111315]'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-neutral-600 flex flex-wrap items-center justify-between gap-2">
              <span>
                Target Persona: <strong className="text-[#111315]">{activeTemplate.targetPersona}</strong>
              </span>
            </div>

            {activeTemplate.subject && (
              <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs">
                <span className="text-neutral-500 mr-2">Subject:</span>
                <span className="text-[#111315] font-medium">{activeTemplate.subject}</span>
              </div>
            )}

            <pre className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-[#111315] font-sans whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
              {activeTemplate.body}
            </pre>
          </div>

          <button
            onClick={() =>
              handleCopy(
                activeTemplate.subject
                  ? `Subject: ${activeTemplate.subject}\n\n${activeTemplate.body}`
                  : activeTemplate.body,
                activeTemplate.id
              )
            }
            className="w-full py-2.5 px-4 rounded-xl bg-[#181A1C] hover:bg-black text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
          >
            {copiedId === activeTemplate.id ? (
              <>
                <Check className="w-4 h-4" />
                Copied to Clipboard
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy {activeTemplate.label} Script
              </>
            )}
          </button>
        </div>
      </div>

      {/* 14-Day Checklist */}
      <div className="p-6 rounded-2xl bg-white border border-neutral-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#111315]">
              14-Day Sprint to Customer #1 (Persisted Locally)
            </h2>
            <p className="text-xs text-[#5E6266] mt-0.5">
              {completedIds.length} of {PLAYBOOK_TASKS.length} milestones completed ({progressPct}%)
            </p>
          </div>
          <div className="w-full sm:w-64 h-2.5 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden">
            <div
              className="h-full bg-[#181A1C] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {PLAYBOOK_TASKS.map((task) => {
            const done = completedIds.includes(task.id);
            return (
              <button
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                  done
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-neutral-50/60 border-neutral-200 hover:bg-white hover:border-neutral-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckSquare className="w-5 h-5 text-emerald-700" />
                  ) : (
                    <Square className="w-5 h-5 text-neutral-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-white text-[#111315] border border-neutral-200">
                        {task.day}
                      </span>
                      <span className="text-[11px] text-neutral-500">{task.phase}</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {task.metric}
                    </span>
                  </div>
                  <h3
                    className={`mt-1.5 text-sm font-semibold ${
                      done ? 'text-neutral-500 line-through' : 'text-[#111315]'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-600 leading-relaxed">{task.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
