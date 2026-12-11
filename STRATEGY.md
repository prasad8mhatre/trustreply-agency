# Attesto — AI-Native Agency Strategy & Execution Playbook

**Category:** Enterprise Security Questionnaire, SIG/CAIQ & Vendor Due Diligence Ops  
**Model:** Productized AI-Native Service (80% AI-Automated Retrieval & Drafting + 20% Human GRC Sign-Off)  
**Sequoia & YC Thesis:** Companies spend **6× more on services than software** because they want *finished, accountable outcomes*, not another tool to operate. Attesto sells completed, citation-backed, human-signed security questionnaires.  
**Target ICP:** B2B SaaS Companies (Seed to Series B, 15–150 employees) selling into Enterprise, Financial Services, Healthcare, and Government  
**Core Promise:** Audit-ready enterprise security questionnaires (SIG, CAIQ, VSAQ, custom Excel/portals) returned in **24–48 hours** with zero hallucinations, full policy citations, and named human GRC sign-off.

---

## 1. Why This Wins: Sequoia & Y Combinator 4-Test Validation

### The 4-Test Validation Matrix

| Validation Test | How Attesto Passes | Operational & Commercial Proof |
| :--- | :--- | :--- |
| **1. Already Paid For** | Companies already bleed cash on this problem—either via \$75–\$150/hr GRC consultants, \$200k+ engineers/AEs pulled off product & quota, or compliance tools that still require manual filling. | Every B2B SaaS company selling \$25k+ ACV deals already absorbs hidden payroll drag (15–30 hours per questionnaire) or hires external GRC help. |
| **2. Recurring** | Security questionnaires are never "one and done." Every new enterprise logo brings a bespoke 150–400 row spreadsheet or portal (OneTrust, Whistic, Coupa, Ariba), followed by annual vendor reassessments. | A growing SaaS company with 2–6 enterprise deals/month faces continuous questionnaire volume year-round—making a monthly retainer the natural buying motion. |
| **3. High Cost of Error** | A single inaccurate answer on encryption at rest, subprocessor residency, breach notification SLA, or MFA enforcement can stall a \$100k–\$500k ARR deal for 4–8 weeks—or create contractual misrepresentation liability. | Buyers reject vague or unverified AI answers immediately. Teams pay \$1,500–\$2,500/mo for **human GRC accountability**. |
| **4. 80% AI + 20% Human Sign-Off** | 80% of questions across SIG Lite/Core, CAIQ v4, VSAQ, and custom spreadsheets map deterministically to the client's existing SOC 2 Type II, ISO 27001 SoA, InfoSec policies, and prior approved answers. | AI handles parsing, retrieval, citation extraction, and first-pass drafting in minutes. A human GRC specialist verifies edge cases, writes gap mitigation language, and signs off. |

### Real Market Rates & Honest Agency Economics (YC Reality Check)

#### Market Benchmarks
* **Upwork / Freelance GRC Specialists:** `$75 – $150/hr` (slow, manual copy-paste, zero reusable knowledge graph).
* **One-Off Questionnaire Consulting:** `$1,000 – $3,000` per SIG Core / custom enterprise security review (typically 5–10 business day turnaround).
* **Ongoing Vendor Due Diligence Retainers:** `$1,500 – $2,500/mo` (fractional GRC / security ops).

#### Attesto Offer Ladder & Realistic Net Margins
Unlike pure SaaS (70–85% margins), AI-native agencies carry real human GRC review, QA, and client-delivery costs—expect **35%–45% net agency margins** once staffed, and **~65%–75% solo founder gross margin** before hiring GRC reviewers.

| Tier | Price | Scope & SLA | Realistic Economics |
| :--- | :--- | :--- | :--- |
| **Trojan Horse (Lead Magnet)** | **$0** | **10-Question Security Audit in 24h** (from a live buyer questionnaire) + Confidence & Gap Report. | Acquisition cost (~30 mins effort) |
| **48-Hour Deal-Unblocker Pilot** | **$750** (one-time) | 1 full questionnaire (up to 250 questions) + Policy Vault setup + Executive Sign-Off PDF. Credited toward Month 1 if converted within 7 days. | ~2.5 hrs human GRC review; ~40–45% net margin at scale |
| **Growth Retainer (Core)** | **$1,800/mo** | Up to 4 questionnaires/mo (or 800 questions), 24–48h SLA, living Policy Vault updates, Slack/email deal-desk support. | ~6–8 hrs human GRC review/mo; ~40–45% net margin at scale |
| **Scale Retainer** | **$3,500/mo** | Unlimited questionnaires + portal entry (Whistic/OneTrust/Coupa) + 12h priority SLA + Trust Center maintenance. | ~14–18 hrs human GRC review/mo; ~35–40% net margin at scale |

---

## 2. Implementation & Execution Architecture

### The 5-Step Operational Workflow

```mermaid
flowchart LR
    S1["1. Onboarding & NDA<br/>(Mutual NDA, Slack, SLA)"] --> S2["2. Policy Vault Ingestion<br/>(SOC 2, ISO, PenTest, Prior Q&As)"]
    S2 --> S3["3. AI / RAG First-Pass<br/>(Hybrid Search + Confidence Score)"]
    S3 --> S4["4. Human GRC Sign-Off<br/>(Verify Med/Low/Gaps, Redlines)"]
    S4 --> S5["5. Delivery & Library Sync<br/>(CSV/Excel/PDF + Trust Library)"]
    S5 -.->|"Compounding Accuracy"| S2
```

#### Step 1: Client Onboarding & NDA (Hour 0–2)
* **Trigger:** Signed pilot/retainer agreement + automated Mutual NDA (DocuSign/Dropbox Sign).
* **Intake:** Client receives a private upload link and dedicated Slack Connect channel (`#attesto-<client>`).
* **Metadata Capture:** Buyer name, deal value/urgency, target deadline (24h/48h), format (`.xlsx`, `.csv`, `.docx`, or Vendor Portal credentials/screen-share), and applicable frameworks (SOC 2, ISO 27001, GDPR, HIPAA, PDPL).

#### Step 2: Policy Vault Ingestion (Hour 2–4)
* **Source Artifacts:** SOC 2 Type II report, ISO 27001 Certificate & Statement of Applicability (SoA), Penetration Test Executive Summary, Architecture & Data Flow Diagrams, DPA / Privacy Policy, InfoSec Policies, and 1–3 prior completed questionnaires.
* **Processing Pipeline:**
  * Documents are parsed (PDF tables preserved via `pdfplumber` / LlamaParse; spreadsheets parsed via `openpyxl`).
  * Content is chunked by control section (e.g., *Access Control*, *Encryption*, *Incident Response*, *Subprocessors*) and tagged with `tenant_id`, `doc_type`, `effective_date`, and `framework`.
  * Embedded into a **strictly tenant-isolated** `pgvector` namespace.

#### Step 3: AI / Retrieval First-Pass Drafting (Automated — ~10–15 mins)
* **Hybrid Retrieval:** Every incoming question runs through semantic vector search + BM25 keyword matching against the client's isolated Policy Vault and Canonical Trust Library.
* **Strict Zero-Hallucination Prompting:** The LLM is constrained to answer *only* from retrieved evidence and must output structured JSON:
  * `draft_answer`: Concise, buyer-ready response tailored to the question's format (Yes/No + explanation, or narrative).
  * `confidence_tier`:
    * **High (85–100%):** Direct match in SOC 2 / Policy / Prior approved Q&A.
    * **Medium (60–84%):** Partial match or requires minor phrasing adjustment.
    * **Low / Gap (<60%):** Control not found in Policy Vault or conflicting evidence.
  * `citations`: Exact document name, section, and page number (e.g., `SOC2_TypeII_2025.pdf, p. 14, CC6.1`).

#### Step 4: Human GRC Review & Sign-Off (Hour 4–24 — 20% Human Layer)
* **Triage by Exception:** The GRC operator does *not* re-read 300 rows linearly. They filter to **Low/Gap** items first, then **Medium**, then spot-check 15% of **High** items.
* **Expert Judgment:**
  * Draft compensating control language where a startup lacks a formal enterprise control (e.g., explaining how AWS GuardDuty + CloudTrail + PagerDuty satisfy continuous monitoring without a legacy SIEM).
  * Align answers with regional nuances (e.g., EU SCCs for EMEA, PDPL residency for UAE).
  * Escalate genuine binary gaps (e.g., "Do you support customer-managed keys / BYOK?") to the client's CTO/Security Lead via a single batched Slack message—never piecemeal.
* **Audit Trail:** Operator clicks **Approve & Sign Off**, logging reviewer ID and timestamp.

#### Step 5: Client-Ready Delivery & Trust Library Updates (Hour 24–48)
* **Format-Preserving Export:** Answers are injected back into the **exact original Excel/CSV columns** (preserving buyer formulas, dropdowns, and sheet structure) alongside a clean branded **PDF Executive Summary** highlighting any flagged gaps or recommended buyer-facing caveats.
* **Compounding Trust Library:** All newly approved Q&A pairs are promoted into the client's canonical Trust Library. By Questionnaire #3, High-confidence auto-drafting rises from ~75% to **90%+**, cutting human review time in half.

---

### Tech Stack & Deployment Plan

| Layer | Technology Choice | Deployment & Rationale |
| :--- | :--- | :--- |
| **Public Landing Page** | Next.js (Static Export) or Astro + Tailwind CSS | **GitHub Pages** or **Vercel** — Zero-cost, instant global CDN, custom domain (`attesto.io`), fast iteration on regional landing pages. |
| **Client & Operator Workbench** | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui | **Vercel** — Built-in Auth (Clerk/NextAuth with RBAC for `operator` vs `client`), crisp split-screen review UI, instant preview deployments. |
| **Backend API & RAG Worker** | Python **FastAPI** + Celery/ARQ (or Node/BullMQ) | **Railway** — Long-running async jobs for multi-MB PDF/Excel parsing, chunking, and batch LLM drafting without serverless timeouts. |
| **Database & Vector Store** | PostgreSQL + `pgvector` + Row-Level Security (RLS) | **Railway Postgres** (or Supabase) — Single database for relational state (clients, SLAs, audit logs) + vector embeddings with strict `tenant_id` isolation. |
| **File Storage** | Cloudflare R2 or AWS S3 (SSE-KMS encrypted) | Encrypted object storage with configurable 30/90-day auto-purge policies for client NDAs and SOC 2 reports. |
| **LLM & Embeddings** | Claude 3.5 Sonnet / GPT-4o (Zero-Data-Retention API) + `text-embedding-3-small` | Enterprise API tiers with **Zero Data Retention (ZDR)**—mandatory contractual requirement when handling client SOC 2 reports and pen tests. |

---

## 3. Product & UX Blueprint

Attesto operates across three connected surfaces that share one underlying data model (`Tenants`, `VaultDocs`, `Questionnaires`, `QAPairs`, `GTMLinkedLeads`).

```mermaid
flowchart TB
    subgraph Public["1. Public Landing Page (Vercel / GitHub Pages)"]
        LP["Value Prop + Regional Proof"]
        Calc["Deal-Velocity & ROI Calculator"]
        Lead["Free 10-Q Audit Intake Form"]
    end

    subgraph Workbench["2. Client & Operator Workbench (Vercel + Railway)"]
        Vault["Policy Vault & Freshness Tracker"]
        Queue["Questionnaire Queue & SLA Timer"]
        Grid["Split-Screen Review Grid<br/>(Question | AI Draft | Citation | Sign-Off)"]
        Export["Format-Preserving Excel/CSV/PDF Export"]
    end

    subgraph GTM["3. GTM Command Center (Internal Ops)"]
        Upwork["Upwork 24h Job-Sniping Feed"]
        Trojan["Trojan Horse Audit Pipeline"]
        Metrics["SLA, Margin & Retainer Utilization"]
    end

    Lead -->|"Auto-creates Prospect Workspace"| Trojan
    Trojan -->|"Converts to $750 Pilot"| Queue
    Vault --> Grid
    Queue --> Grid
    Grid --> Export
```

### Surface 1: Public Landing Page (Conversion Engine)
* **Above the Fold:** *"Close Enterprise Deals 3 Weeks Faster. We Answer Your Security Questionnaires in 48 Hours—Backed by Your Policies & Human GRC Sign-Off."*
* **Interactive Deal-Velocity Calculator:** Inputs: *Average Enterprise ACV ($)*, *Questionnaires/Month*, *Hours spent per questionnaire*. Outputs: *Engineering/AE hours reclaimed* and *ARR unblocked per quarter*.
* **Trust & Security Bar:** Explicit statement of Zero-Data-Retention LLM usage, isolated tenant storage, Mutual NDA on Day 1, and SOC 2-aligned handling.
* **Dual CTAs:** Primary: **"Get a Free 10-Question Audit (24h)"** | Secondary: **"Book a $750 48-Hour Pilot"**.

### Surface 2: Interactive Client / Operator Workbench
* **Client View (Calm, Executive, Self-Serve):**
  * **Policy Vault Tab:** Drag-and-drop SOC 2, ISO, Pen Test, Policies; visual "Freshness Badge" (e.g., *Pen Test expires in 42 days*).
  * **Active Questionnaires Tab:** Live status (`Ingesting` -> `AI Drafting` -> `GRC Review` -> `Ready for Download`) with countdown to the 48h SLA.
  * **Trust Library Tab:** Searchable repository of all approved Q&A pairs for their sales team to copy-paste during live calls.
* **Operator View (High-Speed Split-Screen Review Grid):**
  * Left pane: Original buyer question, section, framework tag, and confidence badge (`High` / `Medium` / `Low`).
  * Center pane: Editable AI draft answer + toggle for short/long form.
  * Right pane: Exact Policy Vault excerpt with document name, page number, and highlight.
  * Keyboard shortcuts (`Cmd+Enter` to Approve & Next, `Cmd+G` to Flag as Client Gap) so an operator can review 200 rows in <90 minutes.

### Surface 3: GTM Command Center (Internal Growth Cockpit)
* **Upwork Sniping Feed:** Saved RSS/API or manual paste queue of matching Upwork jobs with age-since-posted timer (<30m green, >2h red) and one-click proposal generator.
* **Trojan Horse Audit Tracker:** Kanban board (`Lead Identified` -> `Audit Sent` -> `10-Q Returned` -> `Discovery Call` -> `$750 Pilot` -> `$1,800/mo Retainer`) segmented by region (`AMER`, `EMEA`, `UAE`, `APAC`).
* **Unit Economics Monitor:** Tracks human review minutes per questionnaire and effective hourly margin per retainer client.

---

## 4. Sales & First-Customer Acquisition Strategy

### Channel 1: Upwork 24h Job-Sniping

#### Exact Search Queries (Save as Upwork Custom Feeds)
1. `("security questionnaire" OR "SIG" OR "CAIQ" OR "VSAQ") AND ("SaaS" OR "enterprise" OR "SOC 2")`
2. `("vendor security assessment" OR "third party risk" OR "TPRM") AND ("Excel" OR "spreadsheet" OR "portal")`
3. `("RFP" OR "due diligence") AND ("ISO 27001" OR "GDPR" OR "DORA" OR "HIPAA") AND ("questionnaire")`
4. `("SOC 2" OR "InfoSec") AND ("fill out" OR "complete" OR "review") AND ("vendor" OR "client")`

#### Sniping Rules
* **Speed:** Apply within **15–45 minutes** of job posting (first 5 proposals get 70%+ of interviews).
* **Filter:** Payment Verified, Client Spend `$1k+` (or clear funded SaaS company), Regions: US, UK, EU, UAE, SG, AU.
* **Attachment:** Always attach a 1-page redacted sample PDF showing a *Question -> Citation -> Human Sign-Off* table.

#### Winning Upwork Proposal Template
> **Subject/Hook:** Can turn around your [SIG / CAIQ / Security Questionnaire] in 48 hours with full policy citations
>
> Hi [Name],
>
> I saw you need help completing a [X-question / SIG / vendor security] questionnaire for [an enterprise buyer / your upcoming deal]. Most teams lose 15–25 hours of engineering or sales time on these—and a single vague answer on encryption, subprocessors, or incident SLAs can stall the deal for weeks.
>
> **How we work at Attesto (AI-accelerated + Human GRC Sign-Off):**
> 1. You share your SOC 2 / ISO 27001 / InfoSec policies (under mutual NDA) and the buyer's spreadsheet.
> 2. Our retrieval pipeline maps answers directly to your exact policy sections & page numbers—zero generic fluff or hallucinations.
> 3. A GRC specialist reviews every medium/low-confidence item, drafts compensating control language where needed, and delivers the **completed original Excel/CSV + a Gap Summary in 48 hours**.
>
> **De-risked start:** Send me the toughest 10 questions from your sheet today (redacted if you prefer), and I'll return audit-ready answers within 24 hours at no cost so you can test our quality before committing.
>
> Fixed-price pilot for the full questionnaire: **$750** (or **$110/hr** if you prefer hourly). Happy to jump on a 10-minute call today.
>
> Best,  
> [Your Name] — Attesto

---

### Channel 2: LinkedIn + Cold Email "Trojan Horse"

#### Target ICP & Buying Triggers
* **Companies:** B2B SaaS (15–150 employees) selling $20k+ ACV software.
* **Triggers (Sales Navigator / Apollo / Clay):**
  1. Currently hiring their first **Enterprise Account Executive**, **Head of Sales**, or **Solutions Engineer**.
  2. Raised **Seed / Series A / Series B** ($3M–$30M) in the last 90 days.
  3. Recently posted "SOC 2 Type II achieved!" on LinkedIn (they now have the report, which means enterprise buyers are about to hit them with 300-row questionnaires).
* **Personas:** Founder/CEO (Seed–Series A), VP of Sales / CRO (Series A–B), Head of Security / CTO.

#### The Offer: Free 10-Question Security Audit in 24 Hours
Ask for **10 questions** from a live buyer questionnaire + their public Trust Center / Security page (or redacted policy excerpt). Return a polished PDF/CSV in 24h showing:
1. The 10 audit-ready answers.
2. Confidence scores + citations.
3. 2–3 "Deal-Blocker Warnings" (where a typical startup answer would trigger buyer pushback).

#### Outbound Sequence (Email + LinkedIn)
* **Touch 1 (Day 1 — Cold Email):**
  * **Subject:** `Your enterprise AEs + security questionnaires`
  * **Body:**
    > Hi [First Name], noticed you're scaling enterprise sales at [Company] (congrats on [Trigger: the Series A / new AE role / SOC 2]).
    >
    > When your AEs land $50k+ deals, buyers immediately drop a 250-row SIG or custom Excel questionnaire—and it usually pulls your CTO or top engineer off roadmap for 20 hours.
    >
    > We run **Attesto** (AI-assisted + human GRC sign-off) to turn around enterprise security questionnaires in **48 hours** grounded strictly in your SOC 2/policies.
    >
    > **Quick offer:** Send me the 10 toughest questions from a live buyer sheet + your public security page, and I'll send back 10 audit-ready answers with gap flags in **24 hours, free**. Worth a test on your next deal?
* **Touch 2 (Day 3 — LinkedIn Connection + DM):**
  * *"Hi [Name], sent a quick note about taking 250-row enterprise security questionnaires off your CTO/AE's plate in 48h. Happy to run a free 10-question audit on a live sheet if you have one in flight."*
* **Touch 3 (Day 7 — Breakup / Value Bump):**
  * *"Last ping on this—attaching a 1-page sample of how we map SIG/CAIQ answers to SOC 2 page numbers in 48h. Keep us in mind next time a Fortune 500 procurement team drops a 300-row spreadsheet on your desk."*

---

### Channel 3: Regional Tailoring (AMER, EMEA, UAE, APAC)

| Region | Primary Frameworks & Buyer Triggers | Messaging Hook & Positioning |
| :--- | :--- | :--- |
| **AMER** (US & Canada) | **SOC 2 Type II**, HIPAA/BAA, CCPA, SIG Lite/Core, VSAQ, Whistic/OneTrust portals. | **Deal Velocity & Engineering Time:** *"Don't let a 300-row SIG stall your Q4 enterprise close. 48h turnaround, complements Vanta/Drata."* |
| **EMEA** (UK & EU) | **GDPR** (Art. 28, SCCs, EU data residency), **ISO 27001:2022**, **DORA** (financial services ICT risk), NIS2. | **Regulatory Precision:** *"Audit-ready GDPR, ISO 27001, and DORA vendor responses—zero subprocessor or residency ambiguity."* |
| **UAE / GCC** (Dubai, Abu Dhabi, Riyadh) | **UAE PDPL**, DIFC/ADGM Data Protection, **NESA / ADHICS** (healthcare), Gov & semi-gov enterprise tenders. | **Tender & Gov Readiness:** *"Win UAE/GCC enterprise & government tenders faster with PDPL-compliant, executive-grade security responses in 48h."* |
| **APAC** (Singapore & Australia) | **MAS TRM** (SG FinTech), SG PDPA, **Australia Essential Eight / Privacy Act / IRAP** for SG/AU SaaS exporters. | **Cross-Border Export:** *"Built for SG/AU SaaS teams selling into US/EU/regional banks—pass tier-1 vendor due diligence in 48 hours."* |

---

### 14-Day Execution Schedule: Day 1 to First Paid Client

**Goal:** Sign 1x **$750 Pilot** by Day 10 and convert to **$1,800/mo Retainer** by Day 14.

| Days | Focus | Concrete Actions & Deliverables |
| :--- | :--- | :--- |
| **Days 1–2** | **Foundation & Assets** | • Deploy single-page landing site on **Vercel / GitHub Pages** with "Free 10-Q Audit" form.<br>• Spin up **Railway** Postgres (`pgvector`) + FastAPI ingestion/drafting script (even a streamlined internal script works for Client #1—don't overbuild UI before revenue).<br>• Create 1 redacted sample output PDF (10 SIG questions with citations & confidence badges) + Mutual NDA template.<br>• Optimize Upwork profile & save the 4 boolean job-sniping feeds. |
| **Days 3–5** | **Pipeline Ignition** | • Submit **15 targeted Upwork proposals** within <30 mins of posting (5/day).<br>• Build a list of **60 triggered B2B SaaS prospects** (15 AMER, 15 EMEA, 15 UAE, 15 APAC) hiring Enterprise AEs or recently funded.<br>• Send **60 Trojan Horse cold emails + LinkedIn DMs** offering the free 10-question 24h audit. |
| **Days 6–8** | **Trojan Horse Delivery** | • Follow up on all opens/replies; book 10-minute intake calls.<br>• Deliver **2–4 free 10-question audits** within 24 hours with crisp Gap Warnings.<br>• Pitch the **$750 48-Hour Pilot** at the bottom of every audit delivery email (crediting $750 toward Month 1 of the $1,800/mo retainer). |
| **Days 9–10** | **Close & Onboard Pilot #1** | • Close first **$750 Pilot** (via Upwork or direct Stripe invoice + Mutual NDA).<br>• Execute **Step 1 & Step 2**: Ingest client's SOC 2 / ISO / policies into isolated `pgvector` namespace. |
| **Days 11–12** | **Execute 5-Step Workflow** | • Run **Step 3**: AI/RAG first-pass draft across the full 150–300 row questionnaire.<br>• Run **Step 4**: Human GRC review on all Medium/Low/Gap items; batch-confirm any genuine gaps with client CTO in one Slack message.<br>• Run **Step 5**: Deliver completed original Excel/CSV + Executive Gap Summary PDF inside the 48h SLA. |
| **Days 13–14** | **Retainer Conversion** | • Hold 20-minute Pilot Debrief call: show the client their newly populated **Trust Library** (e.g., 220 approved Q&A pairs ready for future deals).<br>• Propose **$1,800/mo Growth Retainer** (crediting the $750 pilot if signed within 7 days -> **$1,050 net for Month 1**).<br>• Capture a 2-sentence testimonial / anonymized case study to fuel Week 3 outbound. |
