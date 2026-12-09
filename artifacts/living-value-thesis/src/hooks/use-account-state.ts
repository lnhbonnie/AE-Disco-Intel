import { useGetThesis, getGetThesisQueryKey } from '@workspace/api-client-react';
import { normalizeWorkspace } from './use-normalized-workspace';
import { buildCanonicalCurrentClaims } from '@/lib/canonical-claims';

export function useAccountState() {
  const query = useGetThesis({ query: { queryKey: getGetThesisQueryKey() } });
  const thesis = query.data ? normalizeWorkspace(query.data) : undefined;
  const version = thesis?.version || 1;
  const claims = thesis ? buildCanonicalCurrentClaims(thesis) : {};
  // Temporary compatibility for route consumers that will be migrated in Step 4.
  const isV2 = version >= 2;

  return {
    version,
    isV2,
    claims,

    corporateObjective: 'Create measurable enterprise value from AI while transforming delivery and operations and preserving trust, quality, and responsible governance.',
    
    // Shared facts
    painBroadStatus: 'Validated',
    painMagnitudeStatus: isV2 ? 'Validated' : 'Need Further Discovery',
    championStatus: 'Hypothesis',
    compellingEventStatus: isV2 ? 'Validated' : 'Need Further Discovery',
    budgetStatus: isV2 ? 'Hypothesis' : 'Need Further Discovery',
    desiredStateStatus: isV2 ? 'Validated' : 'Hypothesis',
    solutionFitStatus: isV2 ? 'Validated' : 'Hypothesis',
    existingSystemsStatus: 'Validated',
    economicBuyerStatus: 'Need Further Discovery',
    
    // Shared texts
    baselineTime: isV2 ? '6–8 weeks' : 'Establish baseline',
    baselineHours: isV2 ? '40–60 hours' : 'Establish baseline',
    targetTime: isV2 ? '≤2 weeks' : 'Define target with customer',
    targetHours: isV2 ? '<20 hours' : 'Define target with customer',
    adoptionTarget: isV2 ? '25 builders / 3 BUs' : 'Define target with customer',
  };
}
