import { useState, useEffect } from 'react';
import { ApiSettings, AppView, AuditRequest, PolicyDoc, QuestionnaireItem } from './types';
import { DEFAULT_POLICIES } from './data/policies';
import { DEFAULT_QUESTIONNAIRE } from './data/questionnaire';
import { runRetrievalBatch } from './engine/retrieval';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { WorkbenchView } from './components/WorkbenchView';
import { PlaybookView } from './components/PlaybookView';
import { AuditModal } from './components/AuditModal';

const LS_POLICIES = 'trustreply_policies_v1';
const LS_ITEMS = 'trustreply_questionnaire_v1';
const LS_AUDITS = 'trustreply_audit_requests_v1';
const LS_API = 'trustreply_api_settings_v1';

export function App() {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditTier, setAuditTier] = useState<string | undefined>(undefined);

  const [policies, setPolicies] = useState<PolicyDoc[]>(() => {
    try {
      const saved = localStorage.getItem(LS_POLICIES);
      return saved ? JSON.parse(saved) : DEFAULT_POLICIES;
    } catch {
      return DEFAULT_POLICIES;
    }
  });

  const [items, setItems] = useState<QuestionnaireItem[]>(() => {
    try {
      const saved = localStorage.getItem(LS_ITEMS);
      if (saved) return JSON.parse(saved);
    } catch {
      // fall through
    }
    return runRetrievalBatch(DEFAULT_QUESTIONNAIRE, DEFAULT_POLICIES);
  });

  const [auditRequests, setAuditRequests] = useState<AuditRequest[]>(() => {
    try {
      const saved = localStorage.getItem(LS_AUDITS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [apiSettings, setApiSettings] = useState<ApiSettings>(() => {
    try {
      const saved = localStorage.getItem(LS_API);
      return saved
        ? JSON.parse(saved)
        : { provider: 'openai', apiKey: '', model: 'gpt-4o-mini' };
    } catch {
      return { provider: 'openai', apiKey: '', model: 'gpt-4o-mini' };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_POLICIES, JSON.stringify(policies));
    } catch {
      // ignore
    }
  }, [policies]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ITEMS, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_AUDITS, JSON.stringify(auditRequests));
    } catch {
      // ignore
    }
  }, [auditRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_API, JSON.stringify(apiSettings));
    } catch {
      // ignore
    }
  }, [apiSettings]);

  const handleOpenAuditModal = (tier?: string) => {
    setAuditTier(tier);
    setAuditModalOpen(true);
  };

  const handleSubmitAudit = (req: Omit<AuditRequest, 'id' | 'submittedAt'>): AuditRequest => {
    const created: AuditRequest = {
      ...req,
      id: `TR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now()
        .toString()
        .slice(-3)}`,
      submittedAt: new Date().toISOString(),
    };
    setAuditRequests((prev) => [created, ...prev]);
    return created;
  };

  const handleDeleteAudit = (id: string) => {
    setAuditRequests((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100">
      <Navbar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAuditModal={handleOpenAuditModal}
        auditCount={auditRequests.length}
      />

      <main className="flex-1">
        {activeView === 'landing' && (
          <LandingView
            onNavigate={setActiveView}
            onOpenAuditModal={handleOpenAuditModal}
          />
        )}
        {activeView === 'workbench' && (
          <WorkbenchView
            policies={policies}
            onSetPolicies={setPolicies}
            items={items}
            onSetItems={setItems}
            apiSettings={apiSettings}
            onSaveApiSettings={setApiSettings}
          />
        )}
        {activeView === 'playbook' && <PlaybookView />}
      </main>

      <footer className="no-print border-t border-slate-800/80 py-6 bg-[#060911]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">TrustReply</span>
            <span>•</span>
            <span>AI-Native Security Questionnaire & Vendor Due Diligence Agency</span>
          </div>
          <div className="flex items-center gap-4 font-mono">
            <span>SOC 2 • ISO 27001 • GDPR • UAE PDPL</span>
          </div>
        </div>
      </footer>

      <AuditModal
        isOpen={auditModalOpen}
        initialTier={auditTier}
        onClose={() => setAuditModalOpen(false)}
        savedRequests={auditRequests}
        onSubmitRequest={handleSubmitAudit}
        onDeleteRequest={handleDeleteAudit}
        onLaunchWorkbench={() => setActiveView('workbench')}
      />
    </div>
  );
}

export default App;
