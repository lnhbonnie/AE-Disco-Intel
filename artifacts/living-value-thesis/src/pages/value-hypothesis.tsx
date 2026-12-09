import { useState } from 'react';
import { 
  PageIntro, EditableTextarea, MetadataRail, 
  ClaimCard, ClaimList, LoadingState, ErrorNotice 
} from '@/components/shared';
import { usePageEdit } from '@/hooks/use-page-edit';
import { useGetThesis, getGetThesisQueryKey } from '@workspace/api-client-react';
import { normalizeWorkspace } from '@/hooks/use-normalized-workspace';
import { buildCanonicalCurrentClaims, claimMetadata, withAeEdit, type CanonicalClaim } from '@/lib/canonical-claims';

function MatrixRow({ label, children, border = true, headerMeta }: { label: string, children: React.ReactNode, border?: boolean, headerMeta?: React.ReactNode }) {
  return (
    <section className={`p-5 bg-[var(--paper-bright)] ${border ? 'border-b border-[var(--line)]' : ''}`}>
      <div className="section-heading-row">
        <div className="text-section-title">{label}</div>
        {headerMeta}
      </div>
      <div>
        {children}
      </div>
    </section>
  )
}

export default function ValueHypothesisPage() {
  const { editMode, setEditMode, getEditedValue, saveEdits, saveClaimEdit, getClaim } = usePageEdit('value-hypothesis');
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
  const coClaim = canonicalClaims['claim:deloitte-value-hypothesis-businessobjective'];
  const displayClaim = (claim: CanonicalClaim) => {
    const stored = getClaim(claim);
    const pending = localEdits[claim.claimId];
    return pending === undefined ? stored : withAeEdit(stored, pending);
  };
  const currentCoClaim = coClaim ? displayClaim(coClaim) : undefined;
  const coText = currentCoClaim?.text ?? 'Improve delivery speed and operating leverage across business units while maintaining enterprise governance.';
  const coMetadata = currentCoClaim ? claimMetadata(currentCoClaim) : undefined;

  const riskDefaults = [
    "Central engineering capacity constrains smaller workflow-specific applications.",
    "Business-led software must extend authoritative systems of record rather than create new silos.",
    "Identity, permissions, private access, publishing, auditability, and security requirements must be satisfied before broader adoption.",
    "Point solutions and fragmented ownership could increase tool sprawl and governance burden.",
    "The pilot must demonstrate measurable business value before broader rollout."
  ];

  return (
    <main className="main-content fade-in">
      <PageIntro
        title="Value Hypothesis"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />

      <div className="panel mb-[24px] overflow-hidden">
        <div className="flex flex-col">
          {/* ROW 1: CORPORATE OBJECTIVE */}
          <MatrixRow label="Corporate Objective">
            <ClaimCard>
              <div className="flex justify-end mb-2">
                {coMetadata ? (
                  <MetadataRail metadata={coMetadata} />
                ) : (
                  null
                )}
              </div>
              <EditableTextarea
                editMode={editMode}
                value={currentCoClaim ? currentCoClaim.text : val('co-1', coText)}
                onChange={v => updateLocal(coClaim?.claimId || 'co-1', v)}
                className="text-body"
              />
            </ClaimCard>
          </MatrixRow>

          {/* ROW 2: BUSINESS STRATEGY */}
          <MatrixRow label="Business Strategy" headerMeta={<MetadataRail sources={['Deloitte Global Impact Report']} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bs-1-t', "1. Redesign delivery and operations around AI.")} onChange={v => updateLocal('bs-1-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bs-1-b', "Embed AI into core workflows and service delivery so work is fundamentally redesigned, not simply automated.")} onChange={v => updateLocal('bs-1-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bs-2-t', "2. Build scalable AI-enabled products and offerings.")} onChange={v => updateLocal('bs-2-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bs-2-b', "Turn AI capabilities into repeatable agentic solutions and offerings that create differentiated client value.")} onChange={v => updateLocal('bs-2-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bs-3-t', "3. Scale AI through trusted governance and workforce adoption.")} onChange={v => updateLocal('bs-3-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bs-3-b', "Pair broader AI adoption with governance, security, workforce enablement, and value measurement so AI can scale with confidence.")} onChange={v => updateLocal('bs-3-b', v)} />
              </ClaimCard>
            </div>
          </MatrixRow>

          {/* ROW 3: BUSINESS INITIATIVES */}
          <MatrixRow label="Business Initiatives" headerMeta={<MetadataRail sources={['Deloitte Global Impact Report']} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bi-1-t', "1. Deploy $3B+ in GenAI investment through FY2030.")} onChange={v => updateLocal('bi-1-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bi-1-b', "Fund transformation of Deloitte’s delivery and operations and development of new AI-enabled products and offerings.")} onChange={v => updateLocal('bi-1-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bi-2-t', "2. Scale agentic AI offerings and ecosystems.")} onChange={v => updateLocal('bi-2-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bi-2-b', "Expand capabilities such as Zora AI and the Global Agentic Network across Deloitte’s technology and alliance ecosystem.")} onChange={v => updateLocal('bi-2-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bi-3-t', "3. Transform internal operations and client service with AI.")} onChange={v => updateLocal('bi-3-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bi-3-b', "Use AI inside Deloitte to change how work is delivered, improve operations, and enhance how Deloitte serves clients.")} onChange={v => updateLocal('bi-3-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="mb-2">
                  <EditableTextarea editMode={editMode} value={val('bi-4-t', "4. Embed trust into AI at scale.")} onChange={v => updateLocal('bi-4-t', v)} className="text-body-strong" />
                </div>
                <EditableTextarea editMode={editMode} value={val('bi-4-b', "Expand Trustworthy AI frameworks, controls, services, and training so AI adoption can grow responsibly.")} onChange={v => updateLocal('bi-4-b', v)} />
              </ClaimCard>
            </div>
          </MatrixRow>

          {/* ROW 4: RISKS & CHALLENGES */}
          <MatrixRow label="Risks & Challenges" headerMeta={<MetadataRail contributor="AI" />}>
              <div>
              {riskDefaults.map((text, idx) => {
                const id = `rc-${idx + 1}`;
                return (
                    <div key={id} className="atomic-claim-row">
                      <span className="atomic-claim-bullet">•</span>
                      <div>
                      <EditableTextarea 
                        editMode={editMode} 
                        value={val(id, text)} 
                        onChange={v => updateLocal(id, v)} 
                      />
                    </div>
                      <MetadataRail status="Hypothesis" />
                    </div>
                );
              })}
              </div>
          </MatrixRow>

          {/* ROW 5: WHY REPLIT */}
          <MatrixRow label="Why Replit" border={false} headerMeta={<MetadataRail contributor="AI" />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-1-t', "Turn client strategy into working software.")} onChange={v => updateLocal('wr-1-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-1-b', "Agent 4 and Multi-Artifact let Deloitte teams move from workshops and recommendations to working applications, prototypes, and digital workflows with clients, compressing the distance between advice and execution.")} onChange={v => updateLocal('wr-1-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-2-t', "Productize Deloitte IP across engagements.")} onChange={v => updateLocal('wr-2-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-2-b', "Templates & Skills, shared workspaces, and reusable application patterns can turn Deloitte methodologies, industry expertise, and accelerators into software assets that can be adapted across teams and client engagements instead of rebuilt from scratch.")} onChange={v => updateLocal('wr-2-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-3-t', "Expand who can build inside Deloitte.")} onChange={v => updateLocal('wr-3-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-3-b', "Agent 4 enables consultants, operators, and domain experts—not only software engineers—to turn workflow needs into working internal tools, freeing central technology teams to focus on higher-value enterprise work.")} onChange={v => updateLocal('wr-3-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-4-t', "Build on client systems and governed data—not around them.")} onChange={v => updateLocal('wr-4-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-4-b', "Connectors and MCP let Deloitte teams build on existing APIs, SaaS systems, and governed enterprise data. Replit’s enterprise integrations with platforms such as Databricks and Microsoft Fabric create a path to production applications while preserving existing data governance and access controls.")} onChange={v => updateLocal('wr-4-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-5-t', "Govern internal and client delivery with enterprise controls.")} onChange={v => updateLocal('wr-5-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-5-b', "SSO, SCIM, role-based access control, audit logs, private access, Security Agent, Auto-Protect, approvals, and enterprise administration give technology and security teams control over who builds, what connects, what is published, and how applications are governed.")} onChange={v => updateLocal('wr-5-b', v)} />
              </ClaimCard>
              <ClaimCard>
                <div className="claim-card-header">
                  <EditableTextarea editMode={editMode} value={val('wr-6-t', "Move from pilot to governed production and handoff.")} onChange={v => updateLocal('wr-6-t', v)} className="text-body-strong" />
                  <MetadataRail status="Hypothesis" />
                </div>
                <EditableTextarea editMode={editMode} value={val('wr-6-b', "Deployments, source control & handoff, shared collaboration, approvals, and sales-assisted Enterprise options such as a dedicated GCP project, single-tenant deployment, Customer Advocate, and Field Engineer give Deloitte a path from prototype to governed production and cleaner transition to internal or client teams.")} onChange={v => updateLocal('wr-6-b', v)} />
              </ClaimCard>
            </div>
          </MatrixRow>
        </div>
      </div>
    </main>
  );
}
