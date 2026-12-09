import { useState } from 'react';
import { PageIntro, EditableTextarea, MetadataRail, SectionHeader, FieldLabel, NamedValue, SupportingText, DividerRowShell, RowLabel } from '@/components/shared';
import { usePageEdit } from '@/hooks/use-page-edit';

function DataRow({ topic, summary, sources, status, contributor, editMode, onSummaryChange }: { topic: string, summary: string, sources?: string[], status?: string, contributor?: string, editMode?: boolean, onSummaryChange?: (v: string) => void }) {
  return (
    <DividerRowShell className="responsive-data-row">
      <div className="responsive-data-row-label">
        <RowLabel>{topic}</RowLabel>
      </div>
      <div className="responsive-data-row-content">
        <EditableTextarea
          editMode={editMode}
          value={summary}
          onChange={onSummaryChange}
          variant={status === 'Need Further Discovery' ? 'discovery' : 'body'}
        />
      </div>
      <div className="responsive-data-row-metadata">
        <MetadataRail sources={sources} status={status} contributor={contributor} />
      </div>
    </DividerRowShell>
  );
}

export default function AccountOverview() {
  const { editMode, setEditMode, getEditedValue, getContributor, saveEdits } = usePageEdit('account-overview');
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});

  const handleEdit = () => {
    setLocalEdits({});
    setEditMode(true);
  };

  const handleCancel = () => {
    setLocalEdits({});
    setEditMode(false);
  };

  const handleSave = () => {
    saveEdits(localEdits);
    setEditMode(false);
  };

  const updateLocal = (key: string, val: string) => setLocalEdits(prev => ({ ...prev, [key]: val }));
  const val = (key: string, def: string) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);
  const contributor = (key: string, def?: string) => getContributor(key, def);

  const xdrHandoff = [
    { key: 'xdr-business-objective', topic: 'BUSINESS OBJECTIVE', summary: 'Improve delivery speed and operating leverage across business units while maintaining enterprise governance.', sources: [], status: 'Hypothesis', contributor: 'AI' },
    { key: 'xdr-1', topic: 'APPLICATION / USE CASE', summary: 'Jordan is evaluating whether selected business teams can build internal workflow applications without routing every request through a full central-engineering project.', sources: ['Salesforce', 'Gong'], status: 'Validated', contributor: undefined },
    { key: 'xdr-2', topic: 'PAIN / IMPACT', summary: 'Smaller workflow-specific application requests compete with higher-priority central engineering work, slowing delivery for business teams.', sources: ['Salesforce', 'Gong'], status: 'Validated', contributor: undefined },
    { key: 'xdr-3', topic: 'DESIRED STATE', summary: 'Enable selected business teams to build internal applications faster while Enterprise Technology retains control over identity, data access, security, and publishing.', sources: ['Gong'], status: 'Hypothesis', contributor: 'AI' },
    { key: 'xdr-4', topic: 'POTENTIAL CHAMPION', summary: 'Jordan appears positioned to coordinate Enterprise Technology stakeholders.', sources: ['Salesforce', 'Gong', 'LinkedIn'], status: 'Hypothesis', contributor: 'AI' },
    { key: 'xdr-4-next', topic: 'NEXT DISCOVERY', summary: 'Test Jordan’s ability to mobilize Security and gain Economic Buyer access.', sources: [], status: 'Need Further Discovery', contributor: undefined },
    { key: 'xdr-5', topic: 'NEW PATH TO REVENUE / BUDGET', summary: 'Map funded initiative / budget path.', sources: [], status: 'Need Further Discovery', contributor: undefined },
    { key: 'xdr-6', topic: 'EXISTING STACK', summary: 'Existing systems of record must remain authoritative; any new application layer should integrate with them rather than replace them.', sources: ['Salesforce', 'Gong'], status: 'Validated', contributor: undefined },
    { key: 'xdr-7', topic: 'TIMING / WHY NOW', summary: 'Surface compelling event / decision timeline.', sources: [], status: 'Need Further Discovery', contributor: undefined }
  ];

  const accountResearch = [
    { key: 'res-1', topic: 'AI INVESTMENT & TRANSFORMATION', summary: 'Deloitte has allocated more than $3B in GenAI investment through FY2030 to transform delivery and operations and launch new products and offerings.', sources: ['Deloitte Global Impact Report'], status: undefined, contributor: undefined },
    { key: 'res-2', topic: 'CLIENT & DELIVERY MODEL', summary: 'Deloitte is scaling agentic AI offerings and helping clients build and operate AI-enabled solutions across its alliance ecosystem.', sources: ['Deloitte Global Impact Report'], status: undefined, contributor: undefined },
    { key: 'res-3', topic: 'OPPORTUNITY IMPLICATION', summary: 'A governed software-creation platform could support both Deloitte’s internal transformation and its client delivery model if enterprise controls and measurable value are proven.', sources: ['Deloitte Global Impact Report'], status: 'Hypothesis', contributor: 'AI' },
    { key: 'res-4', topic: 'STAKEHOLDER CONTEXT', summary: 'Jordan sits in Enterprise Technology; Security/Identity, workflow owners, and an Economic Buyer are likely required to advance the opportunity.', sources: ['Salesforce', 'LinkedIn'], status: 'Hypothesis', contributor: 'AI' },
  ];

  return (
    <main className="main-content fade-in">
      <PageIntro
        title="Deloitte"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />

      <div className="grid gap-5">
        <div className="panel overflow-hidden">
          <SectionHeader title="Opportunity Details" />
          <div className="p-5">
            <div className="responsive-info-grid">
              <div className="min-w-0">
                <FieldLabel>PRIMARY CONTACT</FieldLabel>
                <NamedValue className="block mt-1">Jordan Lee</NamedValue>
                <SupportingText className="block mt-0.5">Managing Director, Enterprise Technology</SupportingText>
              </div>
              <div className="min-w-0">
                <FieldLabel>APPLICATION</FieldLabel>
                <NamedValue className="block mt-1">Internal Workflow Applications</NamedValue>
              </div>
              <div className="min-w-0">
                <FieldLabel>SALES MOTION</FieldLabel>
                <NamedValue className="block mt-1">Land</NamedValue>
              </div>
              <div className="min-w-0">
                <FieldLabel>MEETING DATE & TIME</FieldLabel>
                <NamedValue className="block mt-1">Oct 10, 2026 · 10:00 AM PT</NamedValue>
              </div>
            </div>
          </div>
        </div>

        <div className="panel overflow-hidden">
          <SectionHeader title="XDR Handoff" />
          <div className="flex flex-col px-5 pt-3 pb-3">
            {xdrHandoff.map((item) => (
              <DataRow
                key={item.key}
                topic={item.topic}
                summary={val(item.key, item.summary)}
                sources={item.sources}
                status={item.status}
                contributor={contributor(item.key, item.contributor)}
                editMode={editMode}
                onSummaryChange={(v) => updateLocal(item.key, v)}
              />
            ))}
          </div>
        </div>

        <div className="panel overflow-hidden">
          <SectionHeader title="Account Research" />
          <div className="flex flex-col px-5 pt-3 pb-3">
            {accountResearch.map((item) => (
              <DataRow
                key={item.key}
                topic={item.topic}
                summary={val(item.key, item.summary)}
                sources={item.sources}
                status={item.status}
                contributor={contributor(item.key, item.contributor)}
                editMode={editMode}
                onSummaryChange={(v) => updateLocal(item.key, v)}
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
