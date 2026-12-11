import React from 'react';
import { QuestionnaireItem } from '../types';

interface PrintReportProps {
  items: QuestionnaireItem[];
  reviewerName: string;
  clientCompany: string;
  engagementRef: string;
}

export const PrintReport: React.FC<PrintReportProps> = ({
  items,
  reviewerName,
  clientCompany,
  engagementRef,
}) => {
  const approvedCount = items.filter((i) => i.approved).length;
  const avgConfidence =
    items.length > 0
      ? Math.round(items.reduce((sum, i) => sum + i.confidence, 0) / items.length)
      : 0;

  return (
    <div className="print-only text-slate-900 font-sans">
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Attesto — Executive Security Questionnaire Sign-Off
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            AI-Assisted Policy Retrieval + Human GRC Verification Report
          </p>
        </div>
        <div className="text-right text-xs text-slate-700 font-mono space-y-0.5">
          <div>Client: {clientCompany || 'Unassigned'}</div>
          <div>NDA / Ref: {engagementRef || 'N/A'}</div>
          <div>GRC Lead: {reviewerName || 'Unassigned'}</div>
          <div>Generated: {new Date().toISOString().slice(0, 10)}</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6 text-xs">
        <div className="p-3 border border-slate-300 rounded">
          <div className="text-slate-500">Total Questions</div>
          <div className="text-lg font-bold">{items.length}</div>
        </div>
        <div className="p-3 border border-slate-300 rounded">
          <div className="text-slate-500">GRC Approved</div>
          <div className="text-lg font-bold">
            {approvedCount} / {items.length}
          </div>
        </div>
        <div className="p-3 border border-slate-300 rounded">
          <div className="text-slate-500">Avg. Confidence</div>
          <div className="text-lg font-bold">{avgConfidence}%</div>
        </div>
        <div className="p-3 border border-slate-300 rounded">
          <div className="text-slate-500">Sign-Off Status</div>
          <div className="text-lg font-bold">
            {approvedCount === items.length && items.length > 0 ? 'COMPLETE' : 'IN REVIEW'}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="border border-slate-300 rounded p-3 break-inside-avoid">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 mb-1">
              <span>
                {item.id} • {item.domain} ({item.frameworkRef ?? 'General'})
              </span>
              <span>
                Confidence: {item.confidence}% • {item.approved ? 'APPROVED' : item.status.toUpperCase()}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-900 mb-1.5">{item.question}</p>
            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
              {item.draftAnswer}
            </p>
            {item.citations.length > 0 && (
              <div className="mt-2 pt-1.5 border-t border-slate-200 text-[10px] text-slate-600">
                Sources:{' '}
                {item.citations.map((c) => `${c.policyTitle} (${c.version})`).join(' | ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
