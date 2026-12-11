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

const STORAGE_KEY = 'trustreply_playbook_completed_v1';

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
  const trustReplyAnnualCost = 1800 * 12; // Growth Retainer benchmark
  const netSavings = engCostSaved - trustReplyAnnualCost;
  const roiMultiple = (engCostSaved / trustReplyAnnualCost).toFixed(1);
  const totalDealDaysSaved = annualQuests * Math.max(1, dealDelayDays - 1);
  const quarterlyArrAccelerated = Math.round(questsPerQuarter * avgAcv);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
            Zero-to-One Agency Execution
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight">
            14-Day GTM Playbook & Deal-Velocity ROI
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Step-by-step sprint to land Customer #1, proven outbound scripts, and interactive ROI
            modeling for buyer calls.
          </p>
        </div>

        <button
          onClick={() => setCompletedIds([])}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 hover:text-slate-200 transition-colors self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Checklist
        </button>
      </div>

      {/* Top Grid: ROI Calculator + Outreach Scripts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* ROI Calculator */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <Calculator className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Deal-Velocity ROI Calculator</h2>
                <p className="text-xs text-slate-400">Benchmarked against $1,800/mo Growth Retainer</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Average Enterprise Deal ACV</span>
                <span className="font-mono text-white font-semibold">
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
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Questionnaires / Quarter</span>
                  <span className="font-mono text-white font-semibold">{questsPerQuarter}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={25}
                  step={1}
                  value={questsPerQuarter}
                  onChange={(e) => setQuestsPerQuarter(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Eng Hours / Questionnaire</span>
                  <span className="font-mono text-white font-semibold">{engHoursPerQuest}h</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={40}
                  step={1}
                  value={engHoursPerQuest}
                  onChange={(e) => setEngHoursPerQuest(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Loaded Eng Hourly Rate</span>
                  <span className="font-mono text-white font-semibold">${engHourlyRate}/hr</span>
                </div>
                <input
                  type="range"
                  min={75}
                  max={250}
                  step={5}
                  value={engHourlyRate}
                  onChange={(e) => setEngHourlyRate(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Current Turnaround Delay</span>
                  <span className="font-mono text-white font-semibold">{dealDelayDays} days</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={30}
                  step={1}
                  value={dealDelayDays}
                  onChange={(e) => setDealDelayDays(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Eng Hours Reclaimed / Yr
              </div>
              <p className="mt-1 text-xl font-bold text-white font-mono">
                {engHoursSavedPerYear.toLocaleString()} hrs
              </p>
              <p className="text-[11px] text-cyan-400 mt-0.5">
                {totalDealDaysSaved} deal-days accelerated
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Gross Eng Cost Saved / Yr
              </div>
              <p className="mt-1 text-xl font-bold text-emerald-400 font-mono">
                ${engCostSaved.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Net: {netSavings >= 0 ? `+$${netSavings.toLocaleString()}` : `-$${Math.abs(netSavings).toLocaleString()}`}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                Pipeline Unblocked / Qtr
              </div>
              <p className="mt-1 text-xl font-bold text-white font-mono">
                ${quarterlyArrAccelerated.toLocaleString()}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <div className="text-[11px] text-emerald-300">Eng-Only ROI Multiple</div>
              <p className="mt-1 text-2xl font-extrabold text-emerald-400 font-mono">
                {roiMultiple}x
              </p>
            </div>
          </div>
        </div>

        {/* Outreach Templates */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-white">Copy-Ready Outreach Scripts</h2>
              <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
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
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                Target Persona: <strong className="text-slate-200">{activeTemplate.targetPersona}</strong>
              </span>
            </div>

            {activeTemplate.subject && (
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                <span className="text-slate-500 mr-2">Subject:</span>
                <span className="text-emerald-300 font-medium">{activeTemplate.subject}</span>
              </div>
            )}

            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-sans whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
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
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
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
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              14-Day Sprint to Customer #1 (Persisted Locally)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {completedIds.length} of {PLAYBOOK_TASKS.length} milestones completed ({progressPct}%)
            </p>
          </div>
          <div className="w-full sm:w-64 h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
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
                    ? 'bg-emerald-500/[0.06] border-emerald-500/35'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                        {task.day}
                      </span>
                      <span className="text-[11px] text-slate-500">{task.phase}</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {task.metric}
                    </span>
                  </div>
                  <h3
                    className={`mt-1.5 text-sm font-semibold ${
                      done ? 'text-slate-300 line-through' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{task.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
