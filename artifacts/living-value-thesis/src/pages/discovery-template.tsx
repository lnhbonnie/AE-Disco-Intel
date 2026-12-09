import { useState } from 'react';
import { PageIntro, StatePill, EditableTextarea, MetadataRail, SecondaryButton, SectionHeader, SubgroupHeader, ClaimList, DividerRowShell, RowLabel, FieldLabel, NamedValue, BodyText, SupportingText, ClaimCard, DiscoveryValue } from '@/components/shared';
import { ChevronDown } from 'lucide-react';
import { usePageEdit } from '@/hooks/use-page-edit';

function PlanQuestion({ index, question, deeper, editMode, onQuestionChange, onDeeperChange }: { index: number; question: string; deeper?: string; editMode?: boolean; onQuestionChange?: (v: string) => void; onDeeperChange?: (v: string) => void }) {
  return (
    <div className="rounded-md border border-[var(--line)] p-3 bg-[var(--paper-bright)]">
      <div className="flex gap-3 items-start">
        <span className="text-[12px] font-semibold text-[var(--ink-soft)] pt-[3px] tabular-nums">{String(index).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <div className="mb-2 mt-[1px]">
            {editMode ? (
              <EditableTextarea editMode={true} value={question} onChange={onQuestionChange} />
            ) : (
              <BodyText className="font-semibold">{question}</BodyText>
            )}
          </div>
          {deeper !== undefined && (
            <div className="mt-1">
              <SupportingText><strong>Go deeper:</strong> <EditableTextarea editMode={editMode} value={deeper} onChange={onDeeperChange} className="inline text-[13px]" variant="body" /></SupportingText>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function IntelligenceRow({ label, value, sources, status, contributor, editMode, onChange, variant = "body" }: { label: string, value: string, sources?: string[], status?: string, contributor?: string, editMode?: boolean, onChange?: (v: string) => void, variant?: "body" | "discovery" }) {
  return (
    <DividerRowShell className="responsive-data-row !py-2">
      <div className="responsive-data-row-label">
        <RowLabel>{label}</RowLabel>
      </div>
      <div className="responsive-data-row-content">
        <EditableTextarea
          editMode={editMode}
          value={value}
          onChange={onChange}
          variant={variant}
        />
      </div>
      <div className="responsive-data-row-metadata">
        <MetadataRail sources={sources} status={status} contributor={contributor} />
      </div>
    </DividerRowShell>
  );
}

export default function DiscoveryTemplatePage() {
  const { editMode, setEditMode, getEditedValue, getContributor, saveEdits } = usePageEdit('discovery-template');
  const [localEdits, setLocalEdits] = useState<Record<string, any>>({});

  const handleEdit = () => { setLocalEdits({}); setEditMode(true); };
  const handleCancel = () => { setLocalEdits({}); setEditMode(false); };
  const handleSave = () => { saveEdits(localEdits); setEditMode(false); };
  const updateLocal = (key: string, val: any) => setLocalEdits(prev => ({ ...prev, [key]: val }));
  const val = (key: string, def: any) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);
  const contributor = (key: string, def?: string) => getContributor(key, def);
  const [showPlan, setShowPlan] = useState(true);

  return (
    <main className="main-content fade-in">
      <PageIntro
        title="Discovery Template"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />

      {/* HEADER CONTEXT */}
      <div className="mb-4 text-meta text-[var(--ink)]">
        <span className="block font-semibold text-[var(--ink)]">Jordan Lee — Managing Director, Enterprise Technology</span>
        <span className="discovery-header-context-second block">Internal Workflow Applications · Oct 10, 2026 · 10:00 AM PT · Land</span>
      </div>

      <div className="panel mb-4">
        {/* DISCOVERY MEETING OUTCOMES */}
        <div className="p-4">
          <SectionHeader className="mb-3">Discovery Meeting Outcomes</SectionHeader>
          <div className="grid gap-4 md:grid-cols-3">
            <ClaimCard>
              <FieldLabel>WHY ANYTHING?</FieldLabel>
              <EditableTextarea editMode={editMode} value={val('outcome-1', 'Validate the priority workflow/application problem, its business impact, and the measurable outcome that would justify investment.')} onChange={(value) => updateLocal('outcome-1', value)} className="mt-2" />
            </ClaimCard>
            <ClaimCard>
              <FieldLabel>WHY REPLIT?</FieldLabel>
              <EditableTextarea editMode={editMode} value={val('outcome-2', 'Validate required capabilities, systems/data dependencies, and Enterprise Technology/Security governance fit.')} onChange={(value) => updateLocal('outcome-2', value)} className="mt-2" />
            </ClaimCard>
            <ClaimCard>
              <FieldLabel>BUYING PATH + WHY NOW?</FieldLabel>
              <EditableTextarea editMode={editMode} value={val('outcome-3', 'Validate Champion, Economic Buyer, funded initiative/budget path, timing, Compelling Event, and cost of inaction.')} onChange={(value) => updateLocal('outcome-3', value)} className="mt-2" />
            </ClaimCard>
          </div>
        </div>
      </div>

      {/* 2. BUYING CONTEXT & OPEN GAPS */}
      <div className="discovery-buying-context panel mb-4 p-4">
        <SectionHeader className="mb-3">Buying Context &amp; Open Gaps</SectionHeader>
        <div className="flex flex-col">
          <IntelligenceRow label="POTENTIAL CHAMPION" value={val('ki-1', 'Jordan Lee appears positioned to coordinate Enterprise Technology stakeholders; full Champion criteria and Economic Buyer access remain unvalidated.')} onChange={(v) => updateLocal('ki-1', v)} sources={['Salesforce', 'Gong', 'LinkedIn']} contributor="AI" status="Hypothesis" editMode={editMode} />
          <IntelligenceRow label="ECONOMIC BUYER" value={val('ki-2', 'Identify economic buyer + path to access')} onChange={(v) => updateLocal('ki-2', v)} status="Need Further Discovery" editMode={editMode} variant="discovery" />
          <IntelligenceRow label="DECISION CRITERIA / BUYING PROCESS" value={val('ki-3', 'Map decision criteria / buying process')} onChange={(v) => updateLocal('ki-3', v)} status="Need Further Discovery" editMode={editMode} variant="discovery" />
          <IntelligenceRow label="BUDGET" value={val('ki-4', 'Map funded initiative / budget path')} onChange={(v) => updateLocal('ki-4', v)} status="Need Further Discovery" editMode={editMode} variant="discovery" />
          <IntelligenceRow label="COMPELLING EVENT" value={val('ki-5', 'Surface compelling event / decision timeline')} onChange={(v) => updateLocal('ki-5', v)} status="Need Further Discovery" editMode={editMode} variant="discovery" />
          <IntelligenceRow label="COST OF DOING NOTHING" value={val('ki-6', 'Quantify cost of inaction')} onChange={(v) => updateLocal('ki-6', v)} contributor="AI" status="Hypothesis" editMode={editMode} variant="discovery" />
        </div>
      </div>

      {/* 3. CURRENT STATE */}
      <div className="panel mb-4 p-4">
        <SectionHeader className="mb-3">Current State</SectionHeader>
        <div className="flex flex-col">
          <IntelligenceRow label="PAIN 1" value={val('cs-1', 'Smaller workflow-specific application requests compete with higher-priority central engineering work, slowing delivery for business teams.')} onChange={(v) => updateLocal('cs-1', v)} sources={['Salesforce', 'Gong']} status="Validated" editMode={editMode} />
          <IntelligenceRow label="PAIN 2" value={val('cs-2', 'Spreadsheet and point-tool workflows may create manual handoffs and fragmented ownership.')} onChange={(v) => updateLocal('cs-2', v)} contributor="AI" status="Hypothesis" editMode={editMode} />
          <IntelligenceRow label="PAIN 3" value={val('cs-3', 'Adding a separate SaaS tool for each workflow may create poor fit, more handoffs, and another silo.')} onChange={(v) => updateLocal('cs-3', v)} contributor="AI" status="Hypothesis" editMode={editMode} />
          <IntelligenceRow label="PAIN 4" value={val('cs-4', 'Decentralized application creation without enterprise controls may create identity, access, security, auditability, and ownership risk.')} onChange={(v) => updateLocal('cs-4', v)} contributor="AI" status="Hypothesis" editMode={editMode} />
          <IntelligenceRow label="BUSINESS IMPACT" value={val('cs-5', 'Quantify business impact')} onChange={(v) => updateLocal('cs-5', v)} status="Need Further Discovery" editMode={editMode} variant="discovery" />
        </div>
      </div>

      {/* 4. DESIRED STATE */}
      <div className="panel mb-4 p-4">
        <div className="section-heading-row !mb-3">
          <SectionHeader>Desired State</SectionHeader>
          <MetadataRail contributor="AI" status="Hypothesis" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="discovery-desired-summary">
            <EditableTextarea editMode={editMode} value={val('ds-1', 'Business teams can deliver selected internal workflow applications faster.')} onChange={(v) => updateLocal('ds-1', v)} />
            <EditableTextarea editMode={editMode} value={val('ds-2', 'Enterprise Technology retains control over identity, data access, security, publishing, and lifecycle.')} onChange={(v) => updateLocal('ds-2', v)} />
            <EditableTextarea editMode={editMode} value={val('ds-3', 'Central engineering can focus more capacity on higher-priority and more complex work.')} onChange={(v) => updateLocal('ds-3', v)} />
          </div>
          <div className="discovery-desired-child">
            <div className="section-heading-row !mb-2">
              <SubgroupHeader>Measurable Business Outcomes</SubgroupHeader>
              <MetadataRail contributor="AI" status="Hypothesis" />
            </div>
            <ClaimList className="discovery-list">
              <li><EditableTextarea editMode={editMode} value={val('mbo-1', 'Improve time-to-value for priority business initiatives.')} onChange={(v) => updateLocal('mbo-1', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mbo-2', 'Recover central engineering capacity for higher-priority enterprise work.')} onChange={(v) => updateLocal('mbo-2', v)} /></li>
            </ClaimList>
          </div>
          <div className="discovery-desired-child">
            <div className="section-heading-row !mb-2">
              <SubgroupHeader>Metrics to Quantify</SubgroupHeader>
              <MetadataRail contributor="AI" />
            </div>
            <ClaimList className="discovery-list">
              <li><EditableTextarea editMode={editMode} value={val('mq-1', 'Application Delivery Cycle Time')} onChange={(v) => updateLocal('mq-1', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mq-2', 'Central Engineering Hours per Application')} onChange={(v) => updateLocal('mq-2', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mq-3', 'Manual Workflow Hours')} onChange={(v) => updateLocal('mq-3', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mq-4', 'Applications / Workflows Delivered per Quarter')} onChange={(v) => updateLocal('mq-4', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mq-5', 'Active Governed Builders / Business Units')} onChange={(v) => updateLocal('mq-5', v)} /></li>
              <li><EditableTextarea editMode={editMode} value={val('mq-6', 'Security Review-to-Publish Cycle Time')} onChange={(v) => updateLocal('mq-6', v)} /></li>
            </ClaimList>
          </div>
        </div>
      </div>

      {/* 5. REQUIRED CAPABILITIES */}
      <div className="panel mb-4 p-4">
        <div className="section-heading-row !mb-3">
          <SectionHeader>Required Capabilities</SectionHeader>
          <MetadataRail contributor="AI" />
        </div>
        <table className="discovery-capabilities-table w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="pb-3 border-b border-[var(--line)] w-[28%]"><FieldLabel>CATEGORY</FieldLabel></th>
                  <th className="pb-3 border-b border-[var(--line)] w-[30%]"><FieldLabel>KNOWN</FieldLabel></th>
                  <th className="pb-3 border-b border-[var(--line)] w-[42%]"><FieldLabel>TO VALIDATE</FieldLabel></th>
                </tr>
              </thead>
              <tbody className="align-top">
                <tr className="border-b border-[var(--line)]">
                  <td data-label="CATEGORY" className="py-3 pr-4"><NamedValue>Business User / Workflow Creation</NamedValue></td>
                  <td data-label="KNOWN" className="py-3 pr-4"><DiscoveryValue>Validate existing process</DiscoveryValue></td>
                  <td data-label="TO VALIDATE" className="py-3">
                    {editMode ? (
                      <textarea rows={4} className="w-full border border-[var(--line)] rounded p-2 text-body" value={val('rc-tv-1', 'Business-user software creation\nIdea-to-production workflow\nApplication ownership / handoff\nControlled publishing')} onChange={(e) => updateLocal('rc-tv-1', e.target.value)} />
                    ) : (
                      <ClaimList className="discovery-list">
                        {val('rc-tv-1', 'Business-user software creation\nIdea-to-production workflow\nApplication ownership / handoff\nControlled publishing').split('\n').filter(Boolean).map((v: string, i: number) => <li key={i}><BodyText>{v}</BodyText></li>)}
                      </ClaimList>
                    )}
                  </td>
                </tr>
                <tr className="border-b border-[var(--line)]">
                  <td data-label="CATEGORY" className="py-3 pr-4"><NamedValue>Enterprise Integration / Existing Stack</NamedValue></td>
                  <td data-label="KNOWN" className="py-3 pr-4">
                    <BodyText>Existing systems of record remain authoritative</BodyText>
                    <MetadataRail sources={['Salesforce', 'Gong']} className="justify-start" />
                  </td>
                  <td data-label="TO VALIDATE" className="py-3">
                    {editMode ? (
                      <textarea rows={3} className="w-full border border-[var(--line)] rounded p-2 text-body" value={val('rc-tv-2', 'Integration with systems of record\nEnterprise data access patterns\nAPIs / connectors / MCP requirements')} onChange={(e) => updateLocal('rc-tv-2', e.target.value)} />
                    ) : (
                      <ClaimList className="discovery-list">
                        {val('rc-tv-2', 'Integration with systems of record\nEnterprise data access patterns\nAPIs / connectors / MCP requirements').split('\n').filter(Boolean).map((v: string, i: number) => <li key={i}><BodyText>{v}</BodyText></li>)}
                      </ClaimList>
                    )}
                  </td>
                </tr>
                <tr>
                  <td data-label="CATEGORY" className="py-3 pr-4"><NamedValue>Security / Governance / Operating Controls</NamedValue></td>
                  <td data-label="KNOWN" className="py-3 pr-4"><DiscoveryValue>Validate mandatory criteria</DiscoveryValue></td>
                  <td data-label="TO VALIDATE" className="py-3">
                    {editMode ? (
                      <textarea rows={7} className="w-full border border-[var(--line)] rounded p-2 text-body" value={val('rc-tv-3', 'Enterprise identity / SSO\nProvisioning\nRole-based permissions\nPrivate application access\nAuditability\nSecurity scanning / protection\nControlled publishing / access')} onChange={(e) => updateLocal('rc-tv-3', e.target.value)} />
                    ) : (
                      <ClaimList className="discovery-list">
                        {val('rc-tv-3', 'Enterprise identity / SSO\nProvisioning\nRole-based permissions\nPrivate application access\nAuditability\nSecurity scanning / protection\nControlled publishing / access').split('\n').filter(Boolean).map((v: string, i: number) => <li key={i}><BodyText>{v}</BodyText></li>)}
                      </ClaimList>
                    )}
                  </td>
                </tr>
              </tbody>
        </table>
      </div>

      {/* 6. DISCOVERY QUESTION FUNNEL */}
      <details className="panel" open={showPlan} onToggle={(event) => setShowPlan(event.currentTarget.open)}>
        <summary className="p-4 flex cursor-pointer list-none items-center justify-between gap-4 select-none border-b border-[var(--line)]">
          <div className="flex items-center gap-3">
            <SectionHeader>Discovery Question Funnel</SectionHeader>
            <MetadataRail contributor="AI" />
          </div>
          <ChevronDown size={20} className={showPlan ? 'rotate-180 transition-transform' : 'transition-transform'} />
        </summary>
        {showPlan && (
          <div className="p-4 bg-[var(--paper-bright)] rounded-b-lg">
            
            <div className="mb-4 last:mb-0">
              <div className="border-b border-[var(--line)] pb-2 mb-3"><FieldLabel>WHY ANYTHING? · BUSINESS PROBLEM &amp; IMPACT</FieldLabel></div>
              <div className="discovery-question-grid">
                <PlanQuestion index={1} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-1-q', v)} onDeeperChange={(v) => updateLocal('pq-1-d', v)} question={val('pq-1-q', "From your company reporting, I understand Deloitte is investing heavily in AI to transform delivery and operations and launch new offerings. Where does this internal workflow initiative fit within that broader agenda?")} deeper={val('pq-1-d', "Which priority workflow or application need is most important to prove first?")} />
                <PlanQuestion index={2} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-2-q', v)} onDeeperChange={(v) => updateLocal('pq-2-d', v)} question={val('pq-2-q', "Where does that workflow wait, get re-entered, or depend on central engineering today?")} deeper={val('pq-2-d', "Which step creates the most delay, manual effort, or capacity constraint?")} />
                <PlanQuestion index={3} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-3-q', v)} onDeeperChange={(v) => updateLocal('pq-3-d', v)} question={val('pq-3-q', "What is the business impact of that today?")} deeper={val('pq-3-d', "Is the impact primarily time-to-value, engineering capacity, manual effort, client/service delivery, risk, or something else?")} />
                <PlanQuestion index={4} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-4-q', v)} onDeeperChange={(v) => updateLocal('pq-4-d', v)} question={val('pq-4-q', "How do you measure that impact today?")} deeper={val('pq-4-d', "What are the current delivery cycle, engineering hours, workflow volume, or manual hours?")} />
                <PlanQuestion index={5} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-5-q', v)} onDeeperChange={(v) => updateLocal('pq-5-d', v)} question={val('pq-5-q', "What would have to be measurably different for this pilot to be worth expanding?")} deeper={val('pq-5-d', "Which outcome would justify executive investment?")} />
              </div>
            </div>

            <div className="mb-4 last:mb-0">
              <div className="border-b border-[var(--line)] pb-2 mb-3"><FieldLabel>WHY REPLIT? · CAPABILITIES &amp; GOVERNANCE FIT</FieldLabel></div>
              <div className="discovery-question-grid">
                <PlanQuestion index={6} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-6-q', v)} onDeeperChange={(v) => updateLocal('pq-6-d', v)} question={val('pq-6-q', "Which applications should business teams be able to build themselves, and where must central engineering stay involved?")} deeper={val('pq-6-d', "What determines that boundary?")} />
                <PlanQuestion index={7} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-7-q', v)} onDeeperChange={(v) => updateLocal('pq-7-d', v)} question={val('pq-7-q', "Which systems of record and governed data must these applications use?")} deeper={val('pq-7-d', "Which APIs, SaaS platforms, data sources, or enterprise platforms must remain authoritative?")} />
                <PlanQuestion index={8} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-8-q', v)} onDeeperChange={(v) => updateLocal('pq-8-d', v)} question={val('pq-8-q', "What identity, access, security, audit, and publishing controls are mandatory before production use?")} deeper={val('pq-8-d', "Which requirements are non-negotiable?")} />
                <PlanQuestion index={9} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-9-q', v)} onDeeperChange={(v) => updateLocal('pq-9-d', v)} question={val('pq-9-q', "Once an application becomes business-critical, who owns changes, approvals, support, and lifecycle?")} deeper={val('pq-9-d', "Where should ownership transfer from the builder to Enterprise Technology or another team?")} />
                <PlanQuestion index={10} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-10-q', v)} onDeeperChange={(v) => updateLocal('pq-10-d', v)} question={val('pq-10-q', "What will Enterprise Technology and Security use as the go/no-go criteria for a pilot?")} deeper={val('pq-10-d', "Which requirements would stop the pilot from advancing?")} />
              </div>
            </div>

            <div className="mb-4 last:mb-0">
              <div className="border-b border-[var(--line)] pb-2 mb-3"><FieldLabel>BUYING PATH + WHY NOW? · SPONSOR, FUNDING, TIMING &amp; COST OF INACTION</FieldLabel></div>
              <div className="discovery-question-grid">
                <PlanQuestion index={11} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-11-q', v)} onDeeperChange={(v) => updateLocal('pq-11-d', v)} question={val('pq-11-q', "Who needs to sponsor this, and where would funding come from?")} deeper={val('pq-11-d', "What proof would the Champion need to secure support?")} />
                <PlanQuestion index={12} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-12-q', v)} onDeeperChange={(v) => updateLocal('pq-12-d', v)} question={val('pq-12-q', "What changed to make this worth evaluating now?")} deeper={val('pq-12-d', "Is there a planning cycle, deadline, transformation initiative, client commitment, or other Compelling Event?")} />
                <PlanQuestion index={13} editMode={editMode} onQuestionChange={(v) => updateLocal('pq-13-q', v)} onDeeperChange={(v) => updateLocal('pq-13-d', v)} question={val('pq-13-q', "If nothing changes over the next six months, what is the measurable consequence?")} deeper={val('pq-13-d', "What is the Cost of Doing Nothing in delay, capacity, manual effort, risk, or lost value?")} />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <SecondaryButton>Generate More Questions</SecondaryButton>
            </div>
          </div>
        )}
      </details>
    </main>
  );
}
