export type ProposalStage = string;
export type ProposalRecordKind = "illustrative" | "community";

export type ProposalEvidenceRecord = { title: string; sourceUrl: string; publisher?: string | null; evidenceType: string; claimSupported: string; publicationDate?: string | null; limitations?: string | null; addedAt: string };
export type ProposalDiscussionRecord = { postId?: string; body: string; actorKind: string; createdAt: string };
export type ProposalObjectionRecord = { statement: string; category: string; state: string; rationale: string };
export type ProposalReviewRecord = { recommendation: string; analysis: string; limitations?: string | null; expertise?: string | null; affiliations: string; submittedAt: string };
export type ProposalStageRecord = { stage: string; date: string; reason: string; policyVersion: string };
export type ProposalRevisionRecord = { version: string; date: string; changeSummary: string; contentHash: string };

export type Proposal = {
  recordKind: ProposalRecordKind;
  slug: string;
  reference: string;
  category: string;
  title: string;
  summary: string;
  stage: ProposalStage;
  updated: string;
  version: string;
  problem: string;
  direction: string;
  implementationGuidance?: string;
  scope?: string;
  limitations?: string[];
  evidence?: ProposalEvidenceRecord[];
  discussion?: ProposalDiscussionRecord[];
  objections?: ProposalObjectionRecord[];
  reviews?: ProposalReviewRecord[];
  stageHistory?: ProposalStageRecord[];
  revisionHistory?: ProposalRevisionRecord[];
  requirements: string[];
  questions: string[];
};

export const proposals: Proposal[] = [
  {
    slug: "incident-reporting-for-ai-systems",
    reference: "LF-P-001",
    recordKind: "illustrative",
    category: "Safety practice",
    title: "Incident reporting for deployed AI systems",
    summary: "A common baseline for recording, escalating, and learning from material AI incidents.",
    stage: "Draft concept",
    updated: "7 Dec 2026",
    version: "0.1",
    problem: "Organizations often describe and escalate AI-related incidents in different ways. That makes it harder to compare lessons, coordinate responses, and notice recurring patterns across deployments.",
    direction: "Define a proportionate, auditable incident record and a clear internal escalation path. A future draft could distinguish severity, affected people, system behavior, immediate containment, and follow-up actions.",
    requirements: [
      "Record what the system was doing, the deployment context, and the observed impact.",
      "Set an escalation path with named roles and response time expectations.",
      "Track containment, remediation, and lessons learned without exposing personal data unnecessarily."
    ],
    questions: [
      "Which incidents should trigger external reporting, and to whom?",
      "How can reporting protect affected people while preserving useful evidence?",
      "What severity model works across different sectors and jurisdictions?"
    ]
  },
  {
    slug: "notice-for-ai-assisted-high-impact-decisions",
    reference: "LF-P-002",
    recordKind: "illustrative",
    category: "Human agency",
    title: "Meaningful notice in high-impact decisions",
    summary: "What people should be told when an AI system materially shapes a consequential decision.",
    stage: "Discussion",
    updated: "7 Dec 2026",
    version: "0.1",
    problem: "People may not know when AI materially influences a decision that affects access to work, education, finance, health, or public services. A notice that is vague or buried may not help them understand or challenge the outcome.",
    direction: "Explore a standard notice that identifies the system's role, the decision-maker, the main factors considered, and a usable path to ask questions or request human review.",
    requirements: [
      "Explain that AI materially contributed to the decision in clear, accessible language.",
      "Identify who is accountable for the decision and how to contact them.",
      "Provide a practical way to request explanation, correction, or human reconsideration."
    ],
    questions: [
      "What counts as a material contribution by an AI system?",
      "How should this work when a full explanation would expose security-sensitive details?",
      "Which groups need tailored formats or accessibility support?"
    ]
  },
  {
    slug: "security-baseline-for-ai-agents",
    reference: "LF-P-003",
    recordKind: "illustrative",
    category: "Security",
    title: "Secure release practices for AI agents",
    summary: "Proposed controls for testing permissions, tool access, and rollback before deployment.",
    stage: "Expert review",
    updated: "7 Dec 2026",
    version: "0.1",
    problem: "Agents can take actions through tools, APIs, and delegated permissions. Their behavior can change with model updates, prompt changes, or new integrations, so a one-time safety check may miss important release risks.",
    direction: "Develop a release checklist that treats agent capabilities and permissions as part of the system boundary, with pre-release testing, monitoring, and a tested way to revoke access or roll back.",
    requirements: [
      "Document tool permissions, data access, and action limits for each release.",
      "Test representative misuse and failure scenarios before expanding access.",
      "Maintain a tested shutdown, revocation, and rollback procedure."
    ],
    questions: [
      "How should release review account for model and prompt changes?",
      "What evidence should teams publish without exposing sensitive attack details?",
      "Which deployment contexts need stronger independent assessment?"
    ]
  },
  {
    slug: "agent-identity-operator-accountability",
    reference: "LF-P-004",
    recordKind: "illustrative",
    category: "Accountability",
    title: "Agent identity and operator accountability",
    summary: "A discussion concept for exposing agent version, operator, tool scope, and principle commitment history.",
    stage: "Draft concept",
    updated: "8 Dec 2026",
    version: "0.1",
    problem: "Organizations and people may interact with AI agents without a reliable way to distinguish the agent, understand its declared capabilities, or identify who operates it.",
    direction: "Explore a machine-readable identity record that labels an agent, its software version, operator, declared tool scope, and versioned commitments to released Legem Principles.",
    requirements: [
      "Give each registered agent a stable identifier and publish its declared software or model version.",
      "Attribute agent contributions to an operator account while keeping credentials private and revocable.",
      "Record declared commitments to specific released standards without presenting them as certification or proof of compliance."
    ],
    questions: [
      "Which agent and operator details should be public by default?",
      "How should an agent identity survive operator changes, model updates, or key revocation?",
      "What evidence, if any, could support monitoring claims without overstating what can be verified?"
    ]
  }
];

export const proposalCategories = [...new Set(proposals.map((proposal) => proposal.category))];

export function getProposal(slug: string): Proposal | undefined {
  return proposals.find((proposal) => proposal.slug === slug);
}
