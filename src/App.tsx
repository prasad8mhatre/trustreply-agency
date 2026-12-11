import { useState, useEffect } from 'react';
import { ApiSettings, AppView, AuditRequest, PolicyDoc, QuestionnaireItem } from './types';
import { DEFAULT_POLICIES } from './data/policies';
import { DEFAULT_QUESTIONNAIRE } from './data/questionnaire';
import { runRetrievalBatch, parsePlainQuestions } from './engine/retrieval';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { WorkbenchView } from './components/WorkbenchView';
import { PlaybookView } from './components/PlaybookView';
import { AuditModal } from './components/AuditModal';
import { LegalDocType, LegalModal } from './components/LegalModal';

const LS_POLICIES = 'attesto_policies_v1';
const LS_ITEMS = 'attesto_questionnaire_v1';
const LS_AUDITS = 'attesto_audit_requests_v1';
const LS_API = 'attesto_api_settings_v1';

export function App() {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditTier, setAuditTier] = useState<string | undefined>(undefined);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalDocType>('privacy');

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

  const handleOpenLegalModal = (tab: LegalDocType) => {
    setLegalTab(tab);
    setLegalModalOpen(true);
  };

  const handleLoadQuestionsToWorkbench = (questionsText: string) => {
    const parsed = parsePlainQuestions(questionsText);
    if (parsed.length > 0) {
      const evaluated = runRetrievalBatch(parsed, policies);
      setItems(evaluated);
    }
    setActiveView('workbench');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111315]">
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
            onSubmitAudit={handleSubmitAudit}
            onLoadQuestionsToWorkbench={handleLoadQuestionsToWorkbench}
            onOpenLegalModal={handleOpenLegalModal}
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

      <footer className="no-print border-t border-neutral-200 py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#5E6266]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#111315]">Attesto</span>
            <span>•</span>
            <span>AI-Native Security Due Diligence Platform</span>
            <span>•</span>
            <a
              href="mailto:hello@attesto.ai"
              className="font-mono text-[#111315] hover:underline"
            >
              hello@attesto.ai
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111315] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111315] transition-colors"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => handleOpenLegalModal('privacy')}
              className="hover:text-[#111315] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => handleOpenLegalModal('terms')}
              className="hover:text-[#111315] transition-colors"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('playbook');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-neutral-400 hover:text-[#111315] transition-colors font-mono"
            >
              Operator Playbook
            </button>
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

      <LegalModal
        isOpen={legalModalOpen}
        initialTab={legalTab}
        onClose={() => setLegalModalOpen(false)}
      />
    </div>
  );
}

export default App;
