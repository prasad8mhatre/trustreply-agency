import React, { useState, useRef } from 'react';
import {
  BookOpen,
  Plus,
  Upload,
  Pencil,
  Trash2,
  Search,
  Save,
  X,
  FileText,
  Tag,
} from 'lucide-react';
import { PolicyDoc } from '../types';

interface PolicyVaultPanelProps {
  policies: PolicyDoc[];
  onAddPolicy: (policy: PolicyDoc) => void;
  onUpdatePolicy: (policy: PolicyDoc) => void;
  onDeletePolicy: (id: string) => void;
  highlightedPolicyId?: string | null;
}

export const PolicyVaultPanel: React.FC<PolicyVaultPanelProps> = ({
  policies,
  onAddPolicy,
  onUpdatePolicy,
  onDeletePolicy,
  highlightedPolicyId,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Security Governance');
  const [formTags, setFormTags] = useState('SOC 2, ISO 27001');
  const [formVersion, setFormVersion] = useState('v1.0');
  const [formOwner, setFormOwner] = useState('GRC Lead');
  const [formContent, setFormContent] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = policies.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.frameworkTags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormTitle('');
    setFormCategory('AI Governance');
    setFormTags('ISO 42001, SOC 2');
    setFormVersion('v1.0');
    setFormOwner('Head of Security');
    setFormContent('');
  };

  const startEdit = (policy: PolicyDoc) => {
    setIsAdding(false);
    setEditingId(policy.id);
    setFormTitle(policy.title);
    setFormCategory(policy.category);
    setFormTags(policy.frameworkTags.join(', '));
    setFormVersion(policy.version);
    setFormOwner(policy.owner);
    setFormContent(policy.content);
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    const tags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (isAdding) {
      onAddPolicy({
        id: `pol-${Date.now().toString(36)}`,
        title: formTitle.trim(),
        category: formCategory.trim() || 'General Security',
        frameworkTags: tags.length > 0 ? tags : ['Custom'],
        version: formVersion.trim() || 'v1.0',
        owner: formOwner.trim() || 'GRC Lead',
        lastUpdated: new Date().toISOString().slice(0, 10),
        content: formContent.trim(),
      });
    } else if (editingId) {
      onUpdatePolicy({
        id: editingId,
        title: formTitle.trim(),
        category: formCategory.trim() || 'General Security',
        frameworkTags: tags.length > 0 ? tags : ['Custom'],
        version: formVersion.trim() || 'v1.0',
        owner: formOwner.trim() || 'GRC Lead',
        lastUpdated: new Date().toISOString().slice(0, 10),
        content: formContent.trim(),
      });
    }
    cancelForm();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        if (!text.trim()) return;
        const cleanTitle = file.name.replace(/\.(txt|md)$/i, '').replace(/[-_]/g, ' ');
        onAddPolicy({
          id: `pol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          category: 'Uploaded Policy',
          frameworkTags: ['Uploaded', 'Custom'],
          version: 'v1.0',
          owner: 'Uploaded Document',
          lastUpdated: new Date().toISOString().slice(0, 10),
          content: text.trim(),
        });
      };
      reader.readAsText(file);
    });

    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search policies, controls, or frameworks (SOC 2, PDPL, KMS)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-neutral-200 text-sm text-[#111315] placeholder-neutral-400 focus:outline-none focus:border-[#111315]"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs sm:text-sm font-medium text-[#111315] transition-colors"
          >
            <Upload className="w-4 h-4 text-neutral-600" />
            Upload .txt / .md
          </button>
          <button
            onClick={startAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181A1C] hover:bg-black text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Policy
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      {(isAdding || editingId) && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-2xl bg-white border border-[#111315] shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-[#111315] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#111315]" />
              {isAdding ? 'Add New Policy to Vault' : 'Edit Policy Document'}
            </h4>
            <button
              type="button"
              onClick={cancelForm}
              className="p-1 text-neutral-400 hover:text-[#111315]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-600 mb-1">Policy Title *</label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g., AI Governance & Model Security Policy"
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">Category</label>
              <input
                type="text"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">Version</label>
              <input
                type="text"
                value={formVersion}
                onChange={(e) => setFormVersion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-600 mb-1">
                Framework Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formTags}
                onChange={(e) => setFormTags(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">Policy Owner</label>
              <input
                type="text"
                value={formOwner}
                onChange={(e) => setFormOwner(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-600 mb-1">
              Policy Control Text * (Used by BM25 Retrieval Engine)
            </label>
            <textarea
              rows={4}
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              placeholder="Describe exact controls, SLAs, encryption algorithms, or compliance commitments..."
              className="w-full px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelForm}
              className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-medium text-[#111315]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181A1C] hover:bg-black text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              Save Policy
            </button>
          </div>
        </form>
      )}

      {/* Policy Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((policy) => {
          const isHighlighted = highlightedPolicyId === policy.id;
          return (
            <div
              key={policy.id}
              className={`p-5 rounded-2xl bg-white border transition-all flex flex-col justify-between shadow-sm ${
                isHighlighted
                  ? 'border-emerald-600 ring-1 ring-emerald-600/30'
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0 mt-0.5">
                      <BookOpen className="w-4 h-4 text-[#111315]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#111315] leading-snug">
                        {policy.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-neutral-500">
                        <span className="font-mono text-[#111315] font-medium">{policy.version}</span>
                        <span>•</span>
                        <span>{policy.category}</span>
                        <span>•</span>
                        <span>Updated {policy.lastUpdated}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => startEdit(policy)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-[#111315] hover:bg-neutral-100 transition-colors"
                      title="Edit policy"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeletePolicy(policy.id)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete policy"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs text-neutral-600 leading-relaxed">{policy.content}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {policy.frameworkTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-50 text-[#111315] border border-neutral-200"
                    >
                      <Tag className="w-2.5 h-2.5 text-neutral-500" />
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="text-[11px] text-neutral-500">Owner: {policy.owner}</span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-white border border-neutral-200 text-sm text-neutral-600">
          No policies match "{search}". Add a new policy or upload a `.txt`/`.md` document above.
        </div>
      )}
    </div>
  );
};
