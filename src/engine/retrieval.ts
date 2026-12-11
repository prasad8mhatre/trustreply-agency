import { ConfidenceStatus, PolicyCitation, PolicyDoc, QuestionnaireItem } from '../types';
import { RawQuestionSeed } from '../data/questionnaire';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for',
  'from', 'have', 'how', 'in', 'into', 'is', 'it', 'its', 'many', 'much', 'of',
  'on', 'or', 'our', 'per', 'the', 'their', 'this', 'to', 'what', 'when', 'where',
  'which', 'who', 'with', 'within', 'you', 'your', 'all', 'any', 'new', 'before',
  'prior', 'describe', 'please', 'explain', 'ensure', 'conducted', 'performed',
]);

const SYNONYMS: Record<string, string[]> = {
  mfa: ['2fa', 'multi-factor', 'multifactor', 'fido2', 'webauthn', 'authentication', 'sso'],
  sso: ['saml', 'oidc', 'okta', 'single', 'sign-on', 'identity'],
  encryption: ['encrypted', 'aes', 'aes-256', 'tls', 'kms', 'hsm', 'key', 'cryptographic', 'cipher'],
  encrypted: ['encryption', 'aes', 'tls', 'kms'],
  tls: ['ssl', 'cipher', 'transit', 'https', 'hsts'],
  key: ['kms', 'hsm', 'rotation', 'dek', 'kek', 'cryptographic'],
  keys: ['kms', 'hsm', 'rotation', 'cryptographic'],
  incident: ['breach', 'soc', 'triage', 'nist', 'notification', 'p1', 'alerting'],
  breach: ['incident', 'notification', 'dpa', 'gdpr', 'pdpl', '72'],
  sla: ['hours', 'days', 'minutes', 'remediation', 'triage', 'rto', 'rpo'],
  soc: ['soc2', 'siem', 'audit', 'logging', 'aicpa', 'iso'],
  audit: ['logging', 'logs', 'siem', 'worm', 'retention', 'soc', 'cloudtrail'],
  logs: ['logging', 'siem', 'worm', 'retention', 'audit'],
  gdpr: ['privacy', 'dpa', 'scc', 'pdpl', 'residency', 'dsr', 'dpia'],
  pdpl: ['gdpr', 'privacy', 'uae', 'adhics', 'residency', 'dpia'],
  residency: ['eu', 'uae', 'us-east', 'frankfurt', 'dubai', 'region', 'regional'],
  dpia: ['impact', 'privacy', 'gdpr', 'pdpl', 'assessment'],
  sdlc: ['sast', 'dast', 'sca', 'ci/cd', 'sbom', 'owasp', 'code', 'review'],
  penetration: ['pentest', 'crest', 'vulnerability', 'cve', 'owasp'],
  vulnerability: ['cve', 'sast', 'sca', 'remediation', 'pentest', 'patch'],
  cve: ['vulnerability', 'remediation', 'sast', 'sca', 'critical', 'high'],
  rto: ['recovery', 'disaster', 'failover', 'backup', 'availability', 'bcdr', 'rpo'],
  rpo: ['recovery', 'backup', 'pitr', 'snapshots', 'rto', 'bcdr'],
  disaster: ['bcdr', 'failover', 'rto', 'rpo', 'multi-az', 'backup'],
  backup: ['backups', 'pitr', 'snapshots', 'encrypted', 'rpo', 'multi-az'],
  backups: ['backup', 'pitr', 'snapshots', 'encrypted', 'rpo', 'multi-az'],
  subprocessor: ['sub-processor', 'sub-processors', 'vendor', 'third-party', 'tprm', 'notice'],
  'sub-processor': ['subprocessor', 'vendor', 'third-party', 'tprm', 'notice'],
  'sub-processors': ['subprocessor', 'vendor', 'third-party', 'tprm', 'notice'],
  vendor: ['sub-processor', 'third-party', 'tprm', 'dpa'],
  revocation: ['revoked', 'scim', 'deprovisioning', 'termination', '15'],
  revoked: ['scim', 'deprovisioning', 'termination', 'access'],
  access: ['rbac', 'iam', 'sso', 'mfa', 'jit', 'reviews', 'quarterly'],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\-/.]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-/.]+|[-/.]+$/g, ''))
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandQueryTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    const syns = SYNONYMS[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);
}

function pickBestSnippet(policy: PolicyDoc, queryTokens: string[]): string {
  const sentences = splitSentences(policy.content);
  if (sentences.length === 0) return policy.content.slice(0, 220);

  let bestSentence = sentences[0];
  let bestScore = -1;

  for (const sentence of sentences) {
    const sTokens = new Set(tokenize(sentence));
    let hits = 0;
    for (const qt of queryTokens) {
      if (sTokens.has(qt)) hits += 1;
    }
    if (hits > bestScore) {
      bestScore = hits;
      bestSentence = sentence;
    }
  }

  return bestSentence;
}

export function evaluateQuestionAgainstVault(
  seed: RawQuestionSeed,
  policies: PolicyDoc[],
  existing?: Partial<QuestionnaireItem>
): QuestionnaireItem {
  const baseTokens = tokenize(`${seed.domain} ${seed.question}`);
  const expandedTokens = expandQueryTokens(baseTokens);

  if (policies.length === 0) {
    return {
      id: seed.id,
      domain: seed.domain,
      frameworkRef: seed.frameworkRef,
      question: seed.question,
      status: 'Gap Detected',
      confidence: 0,
      draftAnswer:
        'GAP DETECTED: No policy documents are loaded in the Policy Vault. Add or upload security policies and re-run the retrieval engine.',
      approved: existing?.approved ?? false,
      approvedBy: existing?.approvedBy,
      approvedAt: existing?.approvedAt,
      citations: [],
    };
  }

  // Build document token bags (boost title + frameworkTags)
  const docEntries = policies.map((policy) => {
    const titleTokens = tokenize(`${policy.title} ${policy.category} ${policy.frameworkTags.join(' ')}`);
    const bodyTokens = tokenize(policy.content);
    const combined = [...titleTokens, ...titleTokens, ...bodyTokens];
    const tf = new Map<string, number>();
    for (const t of combined) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    return { policy, tf, length: combined.length };
  });

  const avgDocLen =
    docEntries.reduce((sum, d) => sum + d.length, 0) / Math.max(docEntries.length, 1);

  // Document frequency for expanded query tokens
  const df = new Map<string, number>();
  for (const token of expandedTokens) {
    let count = 0;
    for (const doc of docEntries) {
      if (doc.tf.has(token)) count += 1;
    }
    df.set(token, count);
  }

  const N = docEntries.length;
  const k1 = 1.5;
  const b = 0.75;

  const scored = docEntries.map((doc) => {
    let bm25 = 0;
    let directHits = 0;

    for (const qt of expandedTokens) {
      const freq = doc.tf.get(qt) ?? 0;
      if (freq === 0) continue;

      const docFreq = df.get(qt) ?? 0;
      const idf = Math.log((N - docFreq + 0.5) / (docFreq + 0.5) + 1);
      const tfNorm = (freq * (k1 + 1)) / (freq + k1 * (1 - b + b * (doc.length / avgDocLen)));
      const weight = baseTokens.includes(qt) ? 1.45 : 0.75;
      bm25 += idf * tfNorm * weight;

      if (baseTokens.includes(qt)) {
        directHits += 1;
      }
    }

    const coverage = baseTokens.length > 0 ? directHits / baseTokens.length : 0;
    return {
      policy: doc.policy,
      bm25,
      coverage,
    };
  });

  scored.sort((a, bScore) => bScore.bm25 - a.bm25);
  const top = scored.filter((s) => s.bm25 > 0.35).slice(0, 2);

  const primary = scored[0];
  const rawScore = primary
    ? Math.min(98, Math.round(primary.bm25 * 9.5 + primary.coverage * 42))
    : 0;
  const confidence = Math.max(12, Math.min(98, rawScore));

  let status: ConfidenceStatus = 'Gap Detected';
  if (confidence >= 72) {
    status = 'High Confidence';
  } else if (confidence >= 44) {
    status = 'Needs Review';
  }

  const citations: PolicyCitation[] = top.map((item) => ({
    policyId: item.policy.id,
    policyTitle: item.policy.title,
    version: item.policy.version,
    score: Math.min(99, Math.round(item.bm25 * 10 + item.coverage * 35)),
    snippet: pickBestSnippet(item.policy, expandedTokens),
  }));

  let draftAnswer = '';
  if (status === 'High Confidence' && citations.length > 0) {
    const primaryCite = citations[0];
    const secondarySnippet = citations[1] ? ` Additionally, ${citations[1].snippet}` : '';
    draftAnswer = `Yes. Per our ${primaryCite.policyTitle} (${primaryCite.version}): ${primaryCite.snippet}${secondarySnippet}`;
  } else if (status === 'Needs Review' && citations.length > 0) {
    const primaryCite = citations[0];
    draftAnswer = `[GRC Review Recommended — Partial Policy Match] Based on ${primaryCite.policyTitle} (${primaryCite.version}): ${primaryCite.snippet} Please verify control scope specific to "${seed.domain}" before customer sign-off.`;
  } else {
    draftAnswer = `[Control Gap Detected] No authoritative policy in the current Policy Vault directly addresses "${seed.question.slice(0, 90)}...". Recommend adding a dedicated policy document (e.g., AI Governance or HR Security) or drafting a custom GRC mitigation statement.`;
  }

  return {
    id: seed.id,
    domain: seed.domain,
    frameworkRef: seed.frameworkRef,
    question: seed.question,
    status,
    confidence,
    draftAnswer: existing?.approved && existing.draftAnswer ? existing.draftAnswer : draftAnswer,
    approved: existing?.approved ?? false,
    approvedBy: existing?.approvedBy,
    approvedAt: existing?.approvedAt,
    citations,
    llmEnhanced: existing?.llmEnhanced,
  };
}

export function runRetrievalBatch(
  questions: RawQuestionSeed[],
  policies: PolicyDoc[],
  previousItems: QuestionnaireItem[] = []
): QuestionnaireItem[] {
  const prevMap = new Map(previousItems.map((item) => [item.id, item]));
  return questions.map((q) => evaluateQuestionAgainstVault(q, policies, prevMap.get(q.id)));
}

/**
 * RFC-4180 aware CSV parser supporting 1, 2, or 3+ columns:
 * - 1 col: Question
 * - 2 cols: Domain, Question (or ID, Question)
 * - 3+ cols: ID, Domain, Question
 */
export function parseQuestionnaireCSV(csvText: string): RawQuestionSeed[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') i++;
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.trim().length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) return [];

  // Skip header row if first row looks like column headers
  const firstRowJoined = rows[0].join(' ').toLowerCase();
  const hasHeader =
    firstRowJoined.includes('question') ||
    firstRowJoined.includes('control') ||
    firstRowJoined.includes('domain');
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows
    .map((cols, idx): RawQuestionSeed | null => {
      if (cols.length === 1) {
        if (!cols[0]) return null;
        return {
          id: `Q-${String(idx + 1).padStart(2, '0')}`,
          domain: 'General Security',
          frameworkRef: 'Custom CSV',
          question: cols[0],
        };
      }
      if (cols.length === 2) {
        return {
          id: `Q-${String(idx + 1).padStart(2, '0')}`,
          domain: cols[0] || 'General Security',
          frameworkRef: 'Custom CSV',
          question: cols[1] || cols[0],
        };
      }
      return {
        id: cols[0] || `Q-${String(idx + 1).padStart(2, '0')}`,
        domain: cols[1] || 'General Security',
        frameworkRef: cols[3] || 'Custom CSV',
        question: cols[2] || cols[1] || cols[0],
      };
    })
    .filter((item): item is RawQuestionSeed => item !== null && item.question.length > 3);
}

export function parsePlainQuestions(text: string): RawQuestionSeed[] {
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[\d.\-*)\s]+/, ''))
    .filter((line) => line.length > 5)
    .map((question, idx) => ({
      id: `Q-${String(idx + 1).padStart(2, '0')}`,
      domain: 'Custom Intake',
      frameworkRef: 'Ad-Hoc',
      question,
    }));
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export interface ExportMeta {
  clientCompany?: string;
  reviewerName?: string;
  engagementRef?: string;
}

export function exportQuestionnaireCSV(items: QuestionnaireItem[], meta?: ExportMeta): string {
  const headers = [
    'Client Company',
    'Engagement / NDA Ref',
    'GRC Reviewer',
    'ID',
    'Domain',
    'Framework Ref',
    'Question',
    'Answer',
    'Confidence (%)',
    'Triage Status',
    'Policy Citations',
    'Approved',
    'Approved By',
    'Approved At',
  ];

  const rows = items.map((item) => [
    meta?.clientCompany ?? '',
    meta?.engagementRef ?? '',
    meta?.reviewerName ?? '',
    item.id,
    item.domain,
    item.frameworkRef ?? '',
    item.question,
    item.draftAnswer,
    String(item.confidence),
    item.status,
    item.citations.map((c) => `${c.policyTitle} (${c.version})`).join('; '),
    item.approved ? 'YES' : 'NO',
    item.approvedBy ?? '',
    item.approvedAt ?? '',
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
