import { ApiSettings, PolicyDoc, QuestionnaireItem } from '../types';

export async function enhanceAnswerWithLLM(
  item: QuestionnaireItem,
  policies: PolicyDoc[],
  settings: ApiSettings
): Promise<string> {
  if (!settings.apiKey.trim()) {
    throw new Error('No API key configured. Add your OpenAI or OpenRouter key in Workbench Settings.');
  }

  const endpoint =
    settings.provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

  const citedDocs =
    item.citations.length > 0
      ? item.citations
          .map((c) => {
            const full = policies.find((p) => p.id === c.policyId);
            return `[${c.policyTitle} ${c.version}]\n${full?.content ?? c.snippet}`;
          })
          .join('\n\n')
      : policies
          .slice(0, 3)
          .map((p) => `[${p.title} ${p.version}]\n${p.content}`)
          .join('\n\n');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey.trim()}`,
      ...(settings.provider === 'openrouter'
        ? { 'HTTP-Referer': window.location.origin, 'X-Title': 'TrustReply Workbench' }
        : {}),
    },
    body: JSON.stringify({
      model: settings.model || (settings.provider === 'openrouter' ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
      temperature: 0.2,
      max_tokens: 320,
      messages: [
        {
          role: 'system',
          content:
            'You are a senior GRC & Security Compliance Lead at TrustReply. Write concise, audit-ready, truthful enterprise security questionnaire responses grounded ONLY in the provided Policy Vault excerpts. Cite the exact policy title and version. Never invent controls not present in the excerpts.',
        },
        {
          role: 'user',
          content: `Question (${item.domain} / ${item.frameworkRef ?? 'General'}): ${item.question}\n\nPolicy Vault Excerpts:\n${citedDocs}\n\nWrite a crisp 2-4 sentence enterprise response with exact citations:`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`LLM API error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Empty response returned from LLM provider.');
  }
  return content;
}
