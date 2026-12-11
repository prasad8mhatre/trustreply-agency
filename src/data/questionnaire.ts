export interface RawQuestionSeed {
  id: string;
  domain: string;
  frameworkRef: string;
  question: string;
}

export const DEFAULT_QUESTIONNAIRE: RawQuestionSeed[] = [
  {
    id: 'Q-01',
    domain: 'Cryptography',
    frameworkRef: 'CAIQ EKM-02',
    question:
      'How is customer data encrypted at rest and in transit, and how are cryptographic keys managed and rotated?',
  },
  {
    id: 'Q-02',
    domain: 'Identity & Access',
    frameworkRef: 'SIG Lite IAM-01',
    question:
      'Do you enforce Single Sign-On (SSO) and phishing-resistant Multi-Factor Authentication (MFA) for all workforce and privileged access?',
  },
  {
    id: 'Q-03',
    domain: 'Identity & Access',
    frameworkRef: 'SIG Lite IAM-04',
    question:
      'How frequently are user access reviews conducted, and how quickly is access revoked upon employee termination?',
  },
  {
    id: 'Q-04',
    domain: 'Security Operations',
    frameworkRef: 'CAIQ SEF-03',
    question:
      'What is your incident response SLA for P1 security incidents and within how many hours do you notify enterprise customers of a confirmed data breach?',
  },
  {
    id: 'Q-05',
    domain: 'Monitoring & Compliance',
    frameworkRef: 'SOC 2 CC7.2',
    question:
      'Do you hold a current SOC 2 Type II report or ISO 27001 certification, and how long are immutable audit logs retained in your SIEM?',
  },
  {
    id: 'Q-06',
    domain: 'Data Privacy',
    frameworkRef: 'GDPR / UAE PDPL',
    question:
      'Can you support regional data residency in the EU or UAE, execute a DPA with Standard Contractual Clauses, and fulfill Data Subject Requests?',
  },
  {
    id: 'Q-07',
    domain: 'Product Security',
    frameworkRef: 'CAIQ AIS-04',
    question:
      'Describe your Secure SDLC controls, automated SAST/SCA scanning in CI/CD, and third-party penetration testing frequency.',
  },
  {
    id: 'Q-08',
    domain: 'Product Security',
    frameworkRef: 'SIG Lite VUL-02',
    question:
      'What are your remediation SLAs for Critical and High severity vulnerabilities (CVEs) discovered in production?',
  },
  {
    id: 'Q-09',
    domain: 'Resilience',
    frameworkRef: 'CAIQ BCR-01',
    question:
      'What are your documented Recovery Time Objective (RTO) and Recovery Point Objective (RPO), and how often do you test disaster recovery failover?',
  },
  {
    id: 'Q-10',
    domain: 'Vendor Governance',
    frameworkRef: 'SIG Lite TPRM-01',
    question:
      'How do you assess sub-processors and third-party vendors, and how much advance notice do customers receive before adding a new sub-processor?',
  },
  {
    id: 'Q-11',
    domain: 'Cryptography',
    frameworkRef: 'CAIQ EKM-04',
    question:
      'Are deprecated TLS versions (TLS 1.0/1.1) and weak cipher suites disabled on all public-facing endpoints?',
  },
  {
    id: 'Q-12',
    domain: 'AI Governance',
    frameworkRef: 'ISO 42001 / EU AI Act',
    question:
      'Do you train foundation models on customer data, and what guardrails prevent prompt injection or cross-tenant data leakage in AI workflows?',
  },
  {
    id: 'Q-13',
    domain: 'HR & Physical Security',
    frameworkRef: 'SIG Lite HRS-01',
    question:
      'Are criminal background checks and security awareness training mandatory for all employees prior to accessing production environments?',
  },
  {
    id: 'Q-14',
    domain: 'Resilience',
    frameworkRef: 'CAIQ BCR-03',
    question:
      'Are production databases deployed across multiple Availability Zones with automated encrypted backups?',
  },
  {
    id: 'Q-15',
    domain: 'Data Privacy',
    frameworkRef: 'ADHICS / UAE PDPL',
    question:
      'Do you conduct Data Protection Impact Assessments (DPIAs) before introducing new personal data processing activities?',
  },
];
