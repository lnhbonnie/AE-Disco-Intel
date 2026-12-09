import type { Claim, ThesisWorkspace } from '@workspace/api-client-react';

export const seededSourceOrder = [
  'Salesforce',
  'Gong',
  'LinkedIn Sales Navigator',
  'Clay',
] as const;

export type SourceSystem =
  | (typeof seededSourceOrder)[number]
  | 'Company Source'
  | string;

export type VisibleValidation = 'Validated' | 'Hypothesis' | 'Need Further Discovery';
export type DisplayAuthorship = 'AI' | 'AE Edited' | 'Evidence';

export interface CanonicalClaim {
  claimId: string;
  semanticType: string;
  text: string;
  evidenceRefs: string[];
  sources: SourceSystem[];
  originalGeneration: 'AI' | 'Evidence';
  displayedAuthorship: DisplayAuthorship;
  validation: VisibleValidation;
  aeEdited: boolean;
  updateProvenance: 'initial' | 'current-update' | 'unknown';
  revisionId?: number;
}

export interface CanonicalClaimMetadata {
  sources: SourceSystem[];
  isAI: boolean;
  validation: VisibleValidation;
  displayedAuthorship: DisplayAuthorship;
}

export function toVisibleValidation(state: string): VisibleValidation {
  if (state === 'Customer Validated' || state === 'Validated') return 'Validated';
  if (state === 'Unknown' || state === 'Need Further Discovery') return 'Need Further Discovery';
  return 'Hypothesis';
}

export function normalizeSourceSystem(source: string): SourceSystem {
  if (source.includes('Salesforce')) return 'Salesforce';
  if (source.includes('Gong')) return 'Gong';
  if (source.includes('LinkedIn')) return 'LinkedIn Sales Navigator';
  if (source.includes('Clay')) return 'Clay';
  return 'Company Source';
}

export function sortSources(sources: SourceSystem[]): SourceSystem[] {
  const rank = (source: SourceSystem) => {
    const seededIndex = seededSourceOrder.findIndex((candidate) => candidate === source);
    if (seededIndex >= 0) return seededIndex;
    return source === 'Company Source' ? seededSourceOrder.length : seededSourceOrder.length + 1;
  };
  return [...new Set(sources)].sort((a, b) => rank(a) - rank(b));
}

export function canonicalClaimId(account: string, semanticPath: string): string {
  const slug = `${account}-${semanticPath}`
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `claim:${slug}`;
}

function createClaim(
  workspace: ThesisWorkspace,
  semanticPath: string,
  semanticType: string,
  claim: Claim,
): CanonicalClaim {
  return {
    claimId: canonicalClaimId(workspace.account, semanticPath),
    semanticType,
    text: claim.body,
    // The generated API currently has no claim-to-evidence relation. Keep this
    // explicit rather than inferring authority from coincidental word matches.
    evidenceRefs: [],
    sources: [],
    originalGeneration: 'AI',
    displayedAuthorship: 'AI',
    validation: toVisibleValidation(claim.state),
    aeEdited: false,
    updateProvenance: workspace.version > 1 ? 'current-update' : 'initial',
    revisionId: workspace.version,
  };
}

export function buildCanonicalCurrentClaims(workspace: ThesisWorkspace): Record<string, CanonicalClaim> {
  const entries: Array<[string, CanonicalClaim]> = [];
  const add = (path: string, semanticType: string, claim: Claim) => {
    const canonical = createClaim(workspace, path, semanticType, claim);
    entries.push([canonical.claimId, canonical]);
  };

  Object.entries(workspace.valueHypothesis).forEach(([key, claim]) => {
    add(`value-hypothesis.${key}`, `value-hypothesis.${key}`, claim);
  });
  const semanticKey = (title: string) => {
    const normalized = title.toLowerCase();
    if (normalized.includes('current state')) return 'current-state';
    if (normalized.includes('pain') || normalized.includes('impact')) return 'pain-and-impact';
    if (normalized.includes('required capability')) return 'required-capability';
    if (normalized.includes('differentiation')) return 'replit-differentiation';
    if (normalized.includes('compelling') || normalized.includes('timing')) return 'compelling-event';
    return normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unclassified';
  };

  workspace.livingThesis.whyChange.forEach((claim) => {
    add(`three-whys.why-change.${semanticKey(claim.title)}`, 'three-whys.why-change', claim);
  });
  workspace.livingThesis.whyReplit.forEach((claim) => {
    add(`three-whys.why-replit.${semanticKey(claim.title)}`, 'three-whys.why-replit', claim);
  });
  workspace.livingThesis.whyNow.forEach((claim) => {
    add(`three-whys.why-now.${semanticKey(claim.title)}`, 'three-whys.why-now', claim);
  });

  return Object.fromEntries(entries);
}

export function claimMetadata(claim: CanonicalClaim): CanonicalClaimMetadata {
  return {
    sources: claim.sources,
    isAI: claim.displayedAuthorship === 'AI',
    validation: claim.validation,
    displayedAuthorship: claim.displayedAuthorship,
  };
}

export function withAeEdit(claim: CanonicalClaim, text: string): CanonicalClaim {
  const materiallyEdited = text.trim() !== claim.text.trim();
  if (!materiallyEdited) return claim;
  return {
    ...claim,
    text,
    displayedAuthorship: 'AE Edited',
    aeEdited: true,
  };
}