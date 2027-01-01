// Single source of truth for MedicSec articles and templates.
// Articles.tsx, Templates.tsx, and SiteSearch.tsx all import from here,
// so adding an article/template here makes it appear on its page and in search.

export const printArticles = [
    { src: 'images/print-articles/cybermedicaldevice-1.jpg', alt: 'Cyber Medical Device' },
    { src: 'images/print-articles/saluki.jpg', alt: 'Saluki' },
    { src: 'images/print-articles/academic-tourism.jpg', alt: 'Academic Tourism' },
    { src: 'images/print-articles/remote.jpg', alt: 'Remote Healthcare' },
    { src: 'images/print-articles/cybersecurity.jpg', alt: 'Cybersecurity' },
    { src: 'images/print-articles/kids.jpg', alt: 'Pediatric Device Security' },
    { src: 'images/print-articles/AImedicaldevice-1.jpg', alt: 'AI Medical Device' },
];

export interface ArticleEntry {
    id: string;
    title: string;
    date: string;
    excerpt: string;
    featured: boolean;
    technical?: boolean;
    externalUrl?: string;
    tags?: string[];
}

export const articles: ArticleEntry[] = [
    {
        id: 'how-i-designed-my-first-multi-agent-system',
        title: 'How I Designed My First Multi-Agent System',
        date: '01 Jan 2027',
        excerpt: 'In 2015 I proposed a multiagent security framework for IoT on IBM\'s Big Data Hub. On the last day of 2026 I built Ask Everest — a grounded search-and-answer agent on Cloudflare Workers + Gemini serving nepaliboy.com and medicsec.com — plus a brief two-agent stock system. Architecture, failures, and agent security controls, keys blacked out.',
        featured: true,
        technical: true,
        tags: ['multi-agent systems', 'LLM agents', 'Gemini', 'Cloudflare Workers', 'agent security', 'RBAC']
    },
    {
        id: 'homomorphic-encryption-python',
        title: 'Homomorphic Encryption in Python: Compute on Encrypted Medical Data',
        date: '24 Dec 2026',
        excerpt: 'Two working Python examples with real output — Paillier (phe) adding encrypted numbers, TenSEAL CKKS multiplying encrypted vectors — plus medical use cases, honest limits, and where it fits the FDA/Section 524B story.',
        featured: true,
        technical: true,
        tags: ['homomorphic encryption', 'Paillier', 'TenSEAL', 'CKKS', 'PHI', 'privacy', 'Python']
    },
    {
        id: 'cpss-2026',
        title: 'In Pursuit of the Most Beautiful Conference Venue: Cyber Patient Safety Symposium (CPSS) 2026',
        date: '29 Oct 2026',
        excerpt: 'Two days at the Seaside Forum and Ted Scripps Room in La Jolla: AI misreading a medical image during simulation, medical simulation as the cornerstone of learning medicine, security and quality debt, the open CVSS risk-score question, the missing holistic view across standards — and a proposal for three tracks: Red, Green, and Blue.',
        featured: true,
        tags: ['CPSS', 'conference', 'patient safety', 'CVSS', 'simulation']
    },
    {
        id: 'estar-cybersecurity-510k',
        title: 'eSTAR Cybersecurity Deliverables for 510(k) Submissions: The Complete List',
        date: '16 Oct 2026',
        excerpt: 'Every cybersecurity deliverable FDA expects in an eSTAR 510(k) — drawn from the February 2026 final guidance, with Section 524B statutory must-haves flagged and a fill-in template for each document.',
        featured: true,
        tags: ['eSTAR', '510(k)', 'FDA', 'Section 524B', 'premarket', 'templates']
    },
    {
        id: 'ai-safety-challenges',
        title: 'AI Safety Challenges for Medical Devices: Quality Management, Safety Assurance, and Technical Limitations',
        date: '15 Oct 2026',
        excerpt: 'A deep dive into where AI strains ISO 13485 design controls and ISO 14971 hazard analysis, the technical limits bounding assurance — plus pointers to FDA AI guidance (PCCP, TPLC, 21 CFR 892.2055).',
        featured: false,
        tags: ['AI safety', 'ISO 14971', 'ISO 13485', 'IEC 62304', 'PCCP', 'FDA']
    },
    {
        id: 'code-signing',
        title: 'How to Code Sign, Step by Step',
        date: '16 Sep 2026',
        excerpt: 'Encryption and code signing, step by step — hashing, RSA-4096 and GPG key pairs on Linux, private-key protection, a signing diagram, and an interactive tamper demo. Updated Dec 2026.',
        featured: false,
        technical: true,
        externalUrl: '/code-signing/',
        tags: ['code signing', 'GPG', 'RSA', 'hashing', 'encryption']
    },
    {
        id: 'cyber-safety-dilemma',
        title: 'Transposing Cybersecurity-to-Safety Risks in Medical Devices: The Dilemma of Mathematical Conversion vs. Judgmental Linkage',
        date: '24 Apr 2026',
        excerpt: 'Exploring why cybersecurity and safety risk management must remain distinct yet coordinated processes, avoiding the pitfalls of mathematical fusion.',
        featured: true,
        tags: ['safety', 'risk management', 'ISO 14971', 'hazard analysis']
    },
    {
        id: 'evolving-risk',
        title: 'Evolving Risk Paradigms: Why Medical Device Security Demands a New Approach',
        date: '02 Nov 2025',
        excerpt: 'The convergence of digital technologies and clinical functionality in modern medical devices has necessitated a paradigm shift in how risk is assessed and managed.',
        featured: true,
        tags: ['risk', 'risk management', 'paradigm']
    },
    {
        id: 'post-market-surveillance',
        title: 'Understanding Post-Market Surveillance',
        date: '15 Jan 2025',
        excerpt: 'Key strategies for maintaining security posture after device deployment. Continuous monitoring and vulnerability management are critical.',
        featured: false,
        tags: ['post-market', 'surveillance', 'vulnerability management', 'monitoring']
    }
];

export const worksheetTemplates = [
    { title: "Worksheet A: Cyber Risk Assessment", link: "/templates/worksheet-a", active: true, description: "Worksheet for cyber risk assessment of medical device vulnerabilities.", tags: ['worksheet', 'risk assessment', 'vulnerabilities'] },
    { title: "Worksheet B: Cyber Incident Response", link: "/templates/worksheet-b", active: true, description: "Worksheet for a cyber incident response exercise.", tags: ['worksheet', 'incident response'] }
];

export const estarTemplates = [
    { title: "Cybersecurity Risk Management Plan", link: "/templates/risk-management-plan", tags: ['eSTAR', 'risk management', 'FDA', '510(k)'] },
    { title: "Threat Model (STRIDE)", link: "/templates/threat-model", tags: ['eSTAR', 'threat model', 'STRIDE', 'FDA', '510(k)'] },
    { title: "Cybersecurity Risk Assessment", link: "/templates/risk-assessment", tags: ['eSTAR', 'risk assessment', 'FDA', '510(k)'] },
    { title: "Software Bill of Materials (SBOM) Generation Guide", link: "/templates/sbom-guide", tags: ['eSTAR', 'SBOM', 'software bill of materials', 'FDA', '510(k)'] },
    { title: "Vulnerability Assessment & Software Support", link: "/templates/vulnerability-assessment", tags: ['eSTAR', 'vulnerability', 'FDA', '510(k)'] },
    { title: "Security Assessment of Unresolved Anomalies", link: "/templates/unresolved-anomalies", tags: ['eSTAR', 'unresolved anomalies', 'FDA', '510(k)'] },
    { title: "Cybersecurity Traceability Matrix", link: "/templates/traceability-matrix", tags: ['eSTAR', 'traceability', 'FDA', '510(k)'] },
    { title: "Cybersecurity Measures & Metrics", link: "/templates/security-metrics", tags: ['eSTAR', 'metrics', 'measures', 'FDA', '510(k)'] },
    { title: "Security Architecture Views", link: "/templates/architecture-views", tags: ['eSTAR', 'architecture', 'FDA', '510(k)'] },
    { title: "Security Requirements & Controls", link: "/templates/security-requirements", tags: ['eSTAR', 'security requirements', 'controls', 'FDA', '510(k)'] },
    { title: "Cybersecurity Testing Report", link: "/templates/testing-report", tags: ['eSTAR', 'testing', 'FDA', '510(k)'] },
    { title: "Cybersecurity Labeling", link: "/templates/labeling", tags: ['eSTAR', 'labeling', 'FDA', '510(k)'] },
    { title: "Cybersecurity Management Plan", link: "/templates/management-plan", tags: ['eSTAR', 'management plan', 'FDA', '510(k)'] }
];
