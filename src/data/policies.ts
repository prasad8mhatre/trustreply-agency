import { PolicyDoc } from '../types';

export const DEFAULT_POLICIES: PolicyDoc[] = [
  {
    id: 'pol-enc-kms',
    title: 'Encryption & Key Management Policy (KMS)',
    category: 'Cryptography',
    frameworkTags: ['SOC 2 CC6.1', 'ISO 27001 A.8.24', 'HIPAA', 'CAIQ EKM-02'],
    version: 'v3.2',
    owner: 'Head of Infrastructure Security',
    lastUpdated: '2026-10-14',
    content:
      'All customer data at rest in databases, object storage (S3), EBS volumes, and automated backups is encrypted using AES-256-GCM. Cryptographic keys are managed through AWS Key Management Service (KMS) backed by FIPS 140-3 Level 3 validated Hardware Security Modules (HSMs). Envelope encryption isolates tenant data encryption keys (DEKs) from root key encryption keys (KEKs), with automated 90-day rotation enforced for all customer-managed and service CMKs. All data in transit across public networks and internal service-to-service meshes is encrypted using TLS 1.3 (with TLS 1.2 minimum fallback restricted to AEAD cipher suites) and HSTS preloading. Weak ciphers (RC4, 3DES, SHA-1, TLS 1.0/1.1) are disabled at the load balancer and API gateway.',
  },
  {
    id: 'pol-iam-mfa',
    title: 'Access Control, IAM & MFA Policy',
    category: 'Identity & Access',
    frameworkTags: ['SOC 2 CC6.2', 'ISO 27001 A.5.15', 'SIG Lite', 'Zero Trust'],
    version: 'v4.0',
    owner: 'CISO & IT Operations',
    lastUpdated: '2026-11-02',
    content:
      'Access to production systems, cloud consoles, and corporate SaaS applications is governed by Role-Based Access Control (RBAC) and the principle of least privilege. Centralized Single Sign-On (SSO) via Okta using SAML 2.0 / OIDC is mandatory for all workforce accounts. Phishing-resistant Multi-Factor Authentication (FIDO2/WebAuthn hardware keys or Okta Verify FastPass) is enforced for 100% of employees, contractors, and administrative sessions. Privileged production access requires Just-In-Time (JIT) elevation with manager approval and expires automatically after 4 hours. User access reviews are conducted quarterly, and automated SCIM deprovisioning revokes all tokens within 15 minutes of HR termination.',
  },
  {
    id: 'pol-ir-breach',
    title: 'Incident Response & Breach Notification Plan',
    category: 'Security Operations',
    frameworkTags: ['SOC 2 CC7.4', 'GDPR Art. 33', 'UAE PDPL', 'ISO 27001 A.5.24'],
    version: 'v2.9',
    owner: 'VP of Security Operations',
    lastUpdated: '2026-09-28',
    content:
      'The Security Operations Center (SOC) maintains 24/7/365 automated alerting and on-call incident response coverage. Severity-1 (P1) security incidents are triaged within 15 minutes of detection following NIST SP 800-61 containment, eradication, and forensic preservation procedures. For confirmed personal data breaches, affected enterprise customers are notified without undue delay and within 24 hours via designated security contacts. Regulatory notifications to supervisory authorities (including EU DPAs under GDPR Article 33 and the UAE Data Office under Federal Decree-Law No. 45/2021) are filed within 72 hours. Cross-functional tabletop exercises are executed semi-annually with executive leadership and legal counsel.',
  },
  {
    id: 'pol-soc2-siem',
    title: 'SOC 2 Type II, Audit Logging & SIEM Policy',
    category: 'Monitoring & Compliance',
    frameworkTags: ['SOC 2 CC7.2', 'ISO 27001 A.8.15', 'CAIQ LOG-01'],
    version: 'v3.1',
    owner: 'GRC & SecOps Lead',
    lastUpdated: '2026-11-18',
    content:
      'The organization maintains an independent SOC 2 Type II attestation across Security, Availability, and Confidentiality Trust Services Criteria, audited annually by an AICPA-accredited CPA firm, alongside ISO/IEC 27001:2022 certification. Immutable audit logs—capturing authentication events, privilege escalations, API access, KMS key usage, and database schema changes—are streamed in real time to a centralized SIEM (Datadog Cloud SIEM) with NTP-synchronized UTC timestamps. Logs are stored in WORM (Write-Once-Read-Many) object lock buckets with 365 days of hot searchable retention and 7 years of encrypted archival storage.',
  },
  {
    id: 'pol-privacy-gdpr',
    title: 'GDPR, UAE PDPL & Global Privacy Policy',
    category: 'Data Privacy',
    frameworkTags: ['GDPR', 'UAE PDPL', 'ADHICS', 'APAC PDPA', 'DPA'],
    version: 'v2.6',
    owner: 'Data Protection Officer (DPO)',
    lastUpdated: '2026-10-30',
    content:
      'Enterprise customers execute a standard Data Processing Addendum (DPA) incorporating the latest EU Standard Contractual Clauses (SCCs) and UK International Data Transfer Addendum. Customers may select pinned regional data residency across US-East (Virginia), EU-Central (Frankfurt), or UAE-Central (Abu Dhabi / Dubai) with zero cross-region replication outside the chosen boundary. Data Subject Requests (DSRs) for access, rectification, portability, or erasure are fulfilled within 15 calendar days via self-service API or privacy@ portal. Data Protection Impact Assessments (DPIAs) are mandatory prior to launching new AI or telemetry processing pipelines, aligned with GDPR, UAE PDPL, ADHICS, and Singapore PDPA.',
  },
  {
    id: 'pol-sdlc-appsec',
    title: 'Secure SDLC & Application Security Policy',
    category: 'Product Security',
    frameworkTags: ['SOC 2 CC8.1', 'OWASP ASVS', 'ISO 27001 A.8.25'],
    version: 'v3.4',
    owner: 'VP of Engineering & AppSec',
    lastUpdated: '2026-11-09',
    content:
      'All application code follows a documented Secure Software Development Lifecycle (SDLC) grounded in OWASP Top 10 and ASVS Level 2 controls. Every pull request requires peer review from at least one senior engineer, signed commits, and automated CI/CD gates running SAST (Semgrep), Software Composition Analysis (Snyk/Dependabot) with SBOM generation, secret scanning, and container image vulnerability checks. Production deployments are isolated from development and staging environments with synthetic-only test data. Independent CREST-accredited third-party penetration testing is performed annually and after major architectural changes, with Critical CVEs remediated within 24 hours and High CVEs within 7 days.',
  },
  {
    id: 'pol-bcdr',
    title: 'Business Continuity & Disaster Recovery (BC/DR)',
    category: 'Resilience',
    frameworkTags: ['SOC 2 A1.2', 'ISO 27001 A.5.30', 'CAIQ BCR-01'],
    version: 'v2.4',
    owner: 'Principal SRE',
    lastUpdated: '2026-10-05',
    content:
      'Production infrastructure operates in an active-active multi-Availability Zone (Multi-AZ) architecture with automated health checks and traffic failover. Continuous point-in-time recovery (PITR) snapshots and encrypted cross-region backups (within the customer-approved residency zone) guarantee a Recovery Time Objective (RTO) of under 60 minutes and a Recovery Point Objective (RPO) of under 5 minutes. Full disaster recovery failover simulations and backup restoration verifications are conducted semi-annually, with post-mortem metrics reviewed by executive leadership.',
  },
  {
    id: 'pol-subproc-tprm',
    title: 'Third-Party Risk & Sub-processor Management',
    category: 'Vendor Governance',
    frameworkTags: ['SOC 2 CC9.2', 'SIG Lite', 'GDPR Art. 28'],
    version: 'v2.2',
    owner: 'GRC & Procurement',
    lastUpdated: '2026-09-19',
    content:
      'All third-party vendors and sub-processors undergo a formal security and privacy risk assessment prior to onboarding and annually thereafter. Tier-1 sub-processors storing or processing customer data must maintain current SOC 2 Type II or ISO 27001 certification, execute a binding DPA with equivalent security obligations, and pass annual cyber-insurance verification. A public list of authorized sub-processors is maintained on our Trust Center, and enterprise customers receive at least 30 days advance written notice of any new sub-processor additions with an opportunity to object.',
  },
];
