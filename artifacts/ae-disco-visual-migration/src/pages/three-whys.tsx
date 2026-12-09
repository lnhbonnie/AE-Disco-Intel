import { useState } from 'react';
import { PageIntro, EditableTextarea, MetadataRail, SectionHeader } from '@/components/shared';
import { usePageEdit } from '@/hooks/use-page-edit';
import { useGetThesis, getGetThesisQueryKey } from '@workspace/api-client-react';
import { normalizeWorkspace } from '@/hooks/use-normalized-workspace';
import { buildCanonicalCurrentClaims, claimMetadata, withAeEdit, type CanonicalClaim } from '@/lib/canonical-claims';
import { LoadingState, ErrorNotice } from '@/components/shared';

function getClaimLabel(claimId: string): string | null {
  if (claimId.includes('current-state')) return 'Current State:';
  if (claimId.includes('pain-and-impact')) return 'Pain and Impact:';
  if (claimId.includes('required-capability')) return 'Required Capability:';
  if (claimId.includes('replit-differentiation')) return 'Replit Differentiation:';
  if (claimId.includes('compelling-event')) return 'Compelling Event / Timing:';
  return null;
}

export default function ThreeWhysPage() {
  const { editMode, setEditMode, getEditedValue, saveEdits, saveClaimEdit, getClaim } = usePageEdit('three-whys');
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});

  const accountQuery = useGetThesis({ query: { queryKey: getGetThesisQueryKey() } });
  const thesis = accountQuery.data ? normalizeWorkspace(accountQuery.data) : undefined;

  const handleEdit = () => { setLocalEdits({}); setEditMode(true); };
  const handleCancel = () => { setLocalEdits({}); setEditMode(false); };
  const handleSave = () => {
    saveEdits(localEdits);
    Object.entries(localEdits).forEach(([key, value]) => {
      if (key.startsWith('claim:')) saveClaimEdit(key, value);
    });
    setEditMode(false);
  };
  const updateLocal = (key: string, val: string) => setLocalEdits(prev => ({ ...prev, [key]: val }));
  const val = (key: string, def: string) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);

  if (accountQuery.isLoading) return <LoadingState />;
  if (accountQuery.isError || !thesis) return <ErrorNotice onRetry={() => accountQuery.refetch()} />;

  const canonicalClaims = buildCanonicalCurrentClaims(thesis);
  const whyChangeClaims = Object.values(canonicalClaims).filter(c => c.semanticType === 'three-whys.why-change');
  const whyReplitClaims = Object.values(canonicalClaims).filter(c => c.semanticType === 'three-whys.why-replit');
  const whyNowClaims = Object.values(canonicalClaims).filter(c => c.semanticType === 'three-whys.why-now');
  const displayClaim = (claim: CanonicalClaim) => {
    const stored = getClaim(claim);
    const pending = localEdits[claim.claimId];
    return pending === undefined ? stored : withAeEdit(stored, pending);
  };

  return (
    <main className="main-content fade-in">
      <PageIntro
        title="3 Whys"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />

      <div className="panel overflow-hidden mb-[24px] bg-[var(--paper-bright)]">
        <div className="flex flex-col">
          
          <section className="border-b border-[var(--line)]">
            <SectionHeader title="Why Anything?" />
              <div className="three-whys-claims px-5 pt-3 pb-3">
                {whyChangeClaims.map(claim => {
                  const currentClaim = displayClaim(claim);
                  const label = getClaimLabel(claim.claimId);
                  return (
                    <div key={claim.claimId} className="atomic-claim-row">
                      <span className="atomic-claim-bullet">•</span>
                      <div>
                          {label && <div className="text-field-label text-[var(--ink-soft)] mb-1">{label}</div>}
                          <EditableTextarea 
                            editMode={editMode} 
                            value={currentClaim.text} 
                            onChange={(v) => updateLocal(claim.claimId, v)} 
                            variant={currentClaim.validation === 'Need Further Discovery' ? 'discovery' : 'body'}
                          />
                      </div>
                      <MetadataRail metadata={claimMetadata(currentClaim)} />
                    </div>
                  );
                })}
            </div>
          </section>

          <section className="border-b border-[var(--line)]">
            <SectionHeader title="Why Replit?" />
              <div className="three-whys-claims px-5 pt-3 pb-3">
                {whyReplitClaims.map(claim => {
                  const currentClaim = displayClaim(claim);
                  const label = getClaimLabel(claim.claimId);
                  return (
                    <div key={claim.claimId} className="atomic-claim-row">
                      <span className="atomic-claim-bullet">•</span>
                      <div>
                          {label && <div className="text-field-label text-[var(--ink-soft)] mb-1">{label}</div>}
                          <EditableTextarea 
                            editMode={editMode} 
                            value={currentClaim.text} 
                            onChange={(v) => updateLocal(claim.claimId, v)} 
                            variant={currentClaim.validation === 'Need Further Discovery' ? 'discovery' : 'body'}
                          />
                      </div>
                      <MetadataRail metadata={claimMetadata(currentClaim)} />
                    </div>
                  );
                })}
            </div>
          </section>

          <section>
            <SectionHeader title="Why Now?" />
              <div className="three-whys-claims px-5 pt-3 pb-3">
                {whyNowClaims.map(claim => {
                  const currentClaim = displayClaim(claim);
                  const label = getClaimLabel(claim.claimId);
                  return (
                    <div key={claim.claimId} className="atomic-claim-row">
                      <span className="atomic-claim-bullet">•</span>
                      <div>
                          {label && <div className="text-field-label text-[var(--ink-soft)] mb-1">{label}</div>}
                          <EditableTextarea 
                            editMode={editMode} 
                            value={currentClaim.text} 
                            onChange={(v) => updateLocal(claim.claimId, v)} 
                            variant={currentClaim.validation === 'Need Further Discovery' ? 'discovery' : 'body'}
                          />
                      </div>
                      <MetadataRail metadata={claimMetadata(currentClaim)} />
                    </div>
                  );
                })}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
