import { PlaybookTask } from '../types';

export const PLAYBOOK_TASKS: PlaybookTask[] = [
  {
    id: 'd1-vault',
    day: 'Day 1',
    phase: 'Foundation & Proof',
    title: 'Package a 15-question SIG Lite sample in Attesto Workbench',
    detail:
      'Load your flagship demo workspace with 8 core policies (SOC 2, ISO 27001, GDPR, UAE PDPL) and export a clean Executive Sign-Off PDF as your proof asset.',
    metric: '1 PDF Proof Asset',
  },
  {
    id: 'd2-icp',
    day: 'Day 2',
    phase: 'Foundation & Proof',
    title: 'Build a 100-company ICP list of Series A–B B2B SaaS startups',
    detail:
      'Target 20–150 employee SaaS companies hiring Enterprise AEs or announcing SOC 2 / ISO 27001 milestones across US, UK/EU, and UAE.',
    metric: '100 Qualified Leads',
  },
  {
    id: 'd3-offer',
    day: 'Day 3',
    phase: 'Foundation & Proof',
    title: 'Finalize the "Free 10-Question 24h Audit" hook & pricing sheet',
    detail:
      'Remove all friction: offer to clear the first 10 questions of any live enterprise security questionnaire within 24 hours for free before they pay $750.',
    metric: 'Irresistible Wedge',
  },
  {
    id: 'd4-email-1',
    day: 'Day 4',
    phase: 'Outbound & Audit Offers',
    title: 'Send 25 personalized Cold Emails to VPs of Sales & Founders',
    detail:
      'Reference their open Enterprise AE job posting or recent enterprise customer announcement and offer the 24-hour 10-question audit.',
    metric: '25 Emails Sent',
  },
  {
    id: 'd5-linkedin',
    day: 'Day 5',
    phase: 'Outbound & Audit Offers',
    title: 'Send 20 LinkedIn DMs to Heads of Security / RevOps',
    detail:
      'Use the founder-to-founder DM script focusing on engineering hours saved (18+ hours per SIG/CAIQ) and deal-velocity acceleration.',
    metric: '20 DMs Sent',
  },
  {
    id: 'd6-upwork',
    day: 'Day 6',
    phase: 'Outbound & Audit Offers',
    title: 'Submit 5 high-intent proposals on Upwork / GRC marketplaces',
    detail:
      'Filter for "SIG questionnaire", "CAIQ", "vendor security assessment", and "SOC 2 questionnaire" jobs with verified payment methods.',
    metric: '5 Proposals Live',
  },
  {
    id: 'd7-followup',
    day: 'Day 7',
    phase: 'Outbound & Audit Offers',
    title: 'Execute Day-3 bump follow-ups & share sample Executive PDF',
    detail:
      'Reply in-thread with a 2-sentence bump and attach the redacted sample sign-off report showing citation accuracy.',
    metric: '45+ Touches',
  },
  {
    id: 'd8-ingest',
    day: 'Day 8',
    phase: 'Live Pilots & Demos',
    title: 'Run 2–3 free 10-question audits inside Live Workbench',
    detail:
      'Ingest the prospect’s actual CSV + public Trust Center / security docs, run BM25 + GRC sign-off, and deliver in under 18 hours.',
    metric: '2+ Audits Delivered',
  },
  {
    id: 'd9-loom',
    day: 'Day 9',
    phase: 'Live Pilots & Demos',
    title: 'Record 90-second Loom walkthroughs for each audit delivery',
    detail:
      'Walk the buyer through confidence scores, exact policy citations, and the 2 gaps you caught before their prospect’s CISO saw them.',
    metric: '90s Loom per Lead',
  },
  {
    id: 'd10-partner',
    day: 'Day 10',
    phase: 'Live Pilots & Demos',
    title: 'Partner outreach to 10 vCISOs & Vanta/Drata consultants',
    detail:
      'Offer a 20% recurring referral fee to fractional CISOs whose clients hate filling out 200-row Excel questionnaires.',
    metric: '10 Partner Intros',
  },
  {
    id: 'd11-call',
    day: 'Day 11',
    phase: 'Live Pilots & Demos',
    title: 'Host 15-minute review calls to convert audits into $750 Pilots',
    detail:
      'Anchor against the cost of delaying a $50k–$150k enterprise deal by 3 weeks; close the remaining 140 questions for $750 flat.',
    metric: '1st Paid Pilot',
  },
  {
    id: 'd12-deliver',
    day: 'Day 12',
    phase: 'Close & Retainer',
    title: 'Deliver Pilot #1 full CSV + Executive Sign-Off PDF in <24h',
    detail:
      'Over-deliver on speed and citation quality. Flag any missing policies (e.g., AI Governance or UAE PDPL) as a value-add.',
    metric: '100% SLA Hit',
  },
  {
    id: 'd13-retainer',
    day: 'Day 13',
    phase: 'Close & Retainer',
    title: 'Pitch the $1,800/mo Growth Retainer on Pilot wrap-up call',
    detail:
      'Keep their Policy Vault warm so every future SIG/CAIQ/custom spreadsheet clears in 24 hours without pulling engineers off product.',
    metric: '$1,800/mo MRR',
  },
  {
    id: 'd14-case',
    day: 'Day 14',
    phase: 'Close & Retainer',
    title: 'Capture testimonial & repeat outbound loop with real case study',
    detail:
      'Turn Pilot #1 metrics ("Cleared 142-question SIG Lite in 16 hours, unblocked $85k deal") into your new cold email opener.',
    metric: 'Repeatable Engine',
  },
];

export interface OutreachTemplate {
  id: 'email' | 'linkedin' | 'upwork';
  label: string;
  targetPersona: string;
  subject?: string;
  body: string;
}

export const OUTREACH_TEMPLATES: OutreachTemplate[] = [
  {
    id: 'email',
    label: 'Cold Email',
    targetPersona: 'VP of Sales / Founder (Series A–B SaaS)',
    subject: 'Completed, GRC-signed security questionnaires in 24h (zero eng time)',
    body: `Hi {{FirstName}},

Saw you’re scaling enterprise sales at {{Company}} — congrats on the momentum.

Quick question: how many engineering hours (and deal days) are your AEs losing right now when a buyer drops a 150-row SIG Lite or CAIQ security spreadsheet on you?

At Attesto, we are a done-for-you security questionnaire agency: we deliver completed, policy-cited, human GRC-signed questionnaires (final CSV/XLSX + Executive Sign-Off PDF) in 24 hours instead of 3 weeks—with zero engineering lift on your side.

To prove the quality with zero risk, send me the next questionnaire sitting in your pipeline plus your security docs — we’ll return the first 10 questions fully answered, cited, and GRC-signed in 24 hours for free.

Open to testing us on one live deal this week?

Best,
{{YourName}}
Attesto — Security Due Diligence Agency`,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn DM',
    targetPersona: 'Head of Security / RevOps / Founding AE',
    body: `Hey {{FirstName}} — noticed {{Company}} is moving upmarket into enterprise deals.

Most teams I speak with burn 15–20 hours of senior engineering time per SIG/CAIQ questionnaire (and still wait 2–3 weeks to get a signed package back to procurement).

At Attesto, we handle the entire deliverable end-to-end: you send the spreadsheet and your security docs, and within 24 hours we return a completed, policy-cited workbook + human GRC-signed Executive PDF ready to send to your buyer.

Happy to run a zero-risk 10-question free audit on your next live questionnaire as a 24h benchmark. Want me to send over a redacted sample Sign-Off PDF?`,
  },
  {
    id: 'upwork',
    label: 'Upwork / GRC Proposal',
    targetPersona: 'SaaS Buyers Posting SIG / CAIQ / Vendor Assessment Jobs',
    subject: '24-Hour Completed & GRC-Signed SIG / CAIQ Deliverable (Zero-Risk 10-Q Free Audit)',
    body: `Hi there — I will deliver your completed, policy-cited, and human GRC-signed security questionnaire within 24 hours so your deal moves straight through procurement.

What you receive (finished deliverable, not a DIY tool):
1. Policy Vault Mapping: We ingest your SOC 2 / ISO 27001 / Trust Center / internal policies into an isolated Policy Vault under NDA.
2. Verified & Cited Responses: Every control question is answered against your exact documentation with confidence scoring and section citations—zero guesswork or overstatement.
3. Human GRC Sign-Off Package: A dedicated GRC Lead reviews every line, drafts compliant mitigation language for any genuine gaps, and signs off on the final CSV/Excel + Executive Sign-Off PDF.

Zero-risk 10-question free audit: Share your sheet and security docs and I will return the first 10 questions completed, cited, and signed off within 24 hours at no cost before we lock the full scope ($750 flat for up to 150 questions).

Happy to jump on a quick 10-minute call or start immediately once you share the sheet.`,
  },
];
