import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetThesis, getGetThesisQueryKey, useUpdateThesis, ThesisUpdateResult, ThesisWorkspace, ThesisChange } from '@workspace/api-client-react';
import { PageIntro, LoadingState, ErrorNotice, EmptyState, EditableTextarea, MetadataRail, SectionHeader, SubgroupHeader, FieldLabel, RowLabel } from '@/components/shared';
import { RefreshCw, TriangleAlert, ArrowRight, CheckCircle2, Check, Plus, Trash } from 'lucide-react';
import { Link } from 'wouter';
import { normalizeWorkspace } from '@/hooks/use-normalized-workspace';
import { usePageEdit } from '@/hooks/use-page-edit';

const UPDATE_RESULT_STORAGE_KEY = 'ae-disco-latest-update-result';

function storedUpdateResult(): ThesisUpdateResult | null {
  try {
    const value = localStorage.getItem(UPDATE_RESULT_STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function ChangeStat({ label, value, tone }: { label: string; value: number; tone: string }) {
  let colorClass = "text-[var(--ink-soft)] bg-[var(--paper-deep)] border-[var(--line)]";
  if (tone === "validated") colorClass = "text-[#1E5A35] bg-[#E2F4EB] border-[#B4E0C9]";
  if (tone === "strengthened") colorClass = "text-[#1E5A35] bg-[#E2F4EB] border-[#B4E0C9]";
  if (tone === "new") colorClass = "text-[#0077b5] bg-[#E0F0FA] border-[#A8D4F0]";
  if (tone === "disproven") colorClass = "text-[#C62828] bg-[#FAEBEB] border-[#ECAEAE]";
  
  return (
    <div className={`flex flex-col items-center justify-center p-4 border rounded-lg ${colorClass}`} data-testid={`stat-change-${label.toLowerCase().replaceAll(' ', '-')}`}>
      <strong className="text-2xl font-bold mb-1">{value}</strong>
      <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-center">{label}</span>
    </div>
  );
}

function ChangeItemCard({ item }: { item: ThesisChange }) {
  return (
    <div className="p-4 border border-[var(--line)] rounded-lg bg-[var(--paper-bright)]">
      <div className="flex-1">
        <p className="font-semibold text-[var(--ink)]">{item.area}</p>
        <div className="mt-3 grid gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ink-soft)]">Evidence</span>
            <span className="text-body text-[var(--ink)]">{item.newEvidence}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ink-soft)]">Updated Claim</span>
            <span className="text-body text-[var(--ink)]">{item.v2Interpretation}</span>
          </div>
        </div>
        <div className="mt-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ink-soft)] block mb-1">Why it matters</span>
          <p className="text-body text-[var(--ink-soft)]">{item.whyItMatters}</p>
        </div>
      </div>
    </div>
  );
}

function ChangeGroup({ title, items, tone }: { title: string; items: ThesisChange[]; tone: string }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[13px] font-semibold text-[var(--ink)] flex items-center gap-2">
        {title} <span className="text-[11px] bg-[var(--paper-deep)] px-2 py-0.5 rounded-full text-[var(--ink-soft)] tabular-nums">{items.length}</span>
      </h3>
      {items.length ? (
        <div className="grid gap-3">
          {items.map((item, index) => <ChangeItemCard item={item} key={`${item.area}-${index}`} />)}
        </div>
      ) : (
        <p className="text-[12px] text-[var(--ink-soft)]">No movement in this category.</p>
      )}
    </div>
  );
}

function UpdateResult({ result }: { result: ThesisUpdateResult }) {
  const { changes } = result;
  const groups = [
    ['validated', 'Validated', changes.validated, 'validated'],
    ['strengthened', 'Strengthened', changes.strengthened, 'strengthened'],
    ['newEvidence', 'New learning', changes.newEvidence, 'new'],
    ['disproven', 'Disproven', changes.disproven, 'disproven'],
    ['stillUnknown', 'Need Further Discovery', changes.stillUnknown, 'still-unknown'],
  ] as const;

  return (
    <div className="update-result" data-testid="card-update-result">
      <div className="notice notice-success flex items-start">
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
        <div>
          <strong>Account artifacts updated.</strong><br />
          The conversation context has updated the Discovery Template, Value Hypothesis, and 3 Whys.
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
        <ChangeStat label="Validated" value={changes.validated.length} tone="validated" />
        <ChangeStat label="Strengthened" value={changes.strengthened.length} tone="strengthened" />
        <ChangeStat label="New learning" value={changes.newEvidence.length} tone="new" />
        <ChangeStat label="Disproven" value={changes.disproven.length} tone="disproven" />
        <ChangeStat label="Need Further Discovery" value={changes.stillUnknown.length} tone="unknown" />
      </div>
      <div className="panel overflow-hidden mt-6">
        <div className="p-5">
          <FieldLabel className="block mb-4">Artifact movement</FieldLabel>
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {groups.slice(0, 4).map(([key, title, items, tone]) => <ChangeGroup key={key} title={title as string} items={items as any} tone={tone as string} />)}
          </div>
          {groups[4][2].length > 0 && (
            <div className="mt-6 border-t border-[var(--line)] pt-6">
              <ChangeGroup title="Need Further Discovery" items={groups[4][2] as any} tone="still-unknown" />
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-4 mt-6">
        <Link href="/value-hypothesis" className="button button-secondary w-fit">Inspect Value Hypothesis <ArrowRight size={14} /></Link>
        <Link href="/whys" className="button button-secondary w-fit">Inspect 3 Whys <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}

interface ActionItem {
  id: number;
  action: string;
  owner: string;
  dueDate: string;
  status: string;
}

export default function CallSummaryPage() {
  const client = useQueryClient();
  const thesisQuery = useGetThesis({ query: { queryKey: getGetThesisQueryKey() } });
  const mutation = useUpdateThesis();

  const { editMode, setEditMode, edits, getEditedValue, getContributor, saveEdits } = usePageEdit('call-summary');
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});
  const [localActions, setLocalActions] = useState<ActionItem[]>([]);

  const defaultRecap = 'Deloitte is evaluating a governed model for selected internal workflow applications. The NBM confirmed that smaller application requests compete with central engineering capacity; the pilot will test whether business teams can deliver selected applications faster while Enterprise Technology retains control over systems of record, identity, security, auditability, and publishing.';
  const defaultActions = [
    { id: 1, action: 'Schedule Technical Deep Dive', owner: 'Replit + Deloitte', dueDate: 'Oct 16, 2026', status: 'Open' },
    { id: 2, action: 'Confirm baseline workflow volumes / manual effort', owner: 'Jordan Lee', dueDate: 'Oct 17, 2026', status: 'Open' },
    { id: 3, action: 'Map two pilot workflows to Replit architecture + enterprise controls', owner: 'Replit AE + Field Engineer', dueDate: 'Oct 18, 2026', status: 'Open' },
    { id: 4, action: 'Validate identity, access, audit, integration, and security requirements', owner: 'Deloitte Enterprise Technology / Security', dueDate: 'Oct 22, 2026', status: 'Open' },
    { id: 5, action: 'Confirm Economic Buyer + budget path', owner: 'Jordan Lee + Replit AE', dueDate: 'Oct 24, 2026', status: 'Open' }
  ];
  const defaultEmail = 'Hi Jordan,\n\nThanks for the conversation today. To recap, we discussed Deloitte’s goal to empower business teams to build selected workflow applications faster, while ensuring Enterprise Technology retains full governance over identity, security, and publishing.\n\nNext steps:\n- Map pilot workflows to Replit architecture (Replit Team)\n- Confirm pilot workflows & baselines (Jordan)\n- Schedule Technical Deep Dive (Both)\n\nBest,\nBonnie\nReplit AE';

  const [result, setResult] = useState<ThesisUpdateResult | null>(storedUpdateResult);

  const val = (key: string, def: string) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);
  const updateLocal = (key: string, v: string) => setLocalEdits(prev => ({ ...prev, [key]: v }));

  const savedActionsStr = getEditedValue('actions', '');
  const correctedDueDates: Record<string, string> = {
    'Sep 16, 2026': 'Oct 16, 2026',
    'Sep 17, 2026': 'Oct 17, 2026',
    'Sep 18, 2026': 'Oct 18, 2026',
    'Sep 22, 2026': 'Oct 22, 2026',
    'Sep 24, 2026': 'Oct 24, 2026',
  };
  const savedActions: ActionItem[] = (savedActionsStr ? JSON.parse(savedActionsStr) : defaultActions)
    .map((item: ActionItem) => ({ ...item, dueDate: correctedDueDates[item.dueDate] ?? item.dueDate }));
  const currentActions = editMode ? localActions : savedActions;

  const handleEdit = () => {
    setLocalEdits({});
    setLocalActions([...savedActions]);
    setEditMode(true);
  };
  const handleCancel = () => {
    setLocalEdits({});
    setEditMode(false);
  };
  const handleSave = () => {
    saveEdits({ ...localEdits, actions: JSON.stringify(localActions) });
    setEditMode(false);
  };

  const addActionItem = () => {
    setLocalActions([...localActions, { id: Date.now(), action: '', owner: '', dueDate: '', status: 'Open' }]);
  };

  const removeActionItem = (id: number) => {
    setLocalActions(localActions.filter(a => a.id !== id));
  };

  const updateActionItem = (id: number, field: keyof ActionItem, value: string) => {
    setLocalActions(localActions.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const handleUpdate = () => {
    if (!thesisQuery.data) return;
    const normalized = normalizeWorkspace(thesisQuery.data);

    const actionItemsText = savedActions.map(a => `- [${a.status}] ${a.action} (Owner: ${a.owner}; Due: ${a.dueDate || '—'})`).join('\n');
    const combinedNotes = `
CALL RECAP:
${val('recap', defaultRecap)}

ACTION ITEMS:
${actionItemsText}

AE NOTES:
${val('aeNotes', '')}
    `.trim();

    mutation.mutate({ data: {
      current: normalized,
      discoveryEvidence: {
        sourceSystem: 'Gong',
        sourceType: 'NBM Call',
        rawText: combinedNotes,
        customerDirect: true,
        capturedAt: new Date().toISOString(),
      },
    } }, {
      onSuccess: (updateResult) => {
        setResult(updateResult);
        localStorage.setItem(UPDATE_RESULT_STORAGE_KEY, JSON.stringify(updateResult));
        client.setQueryData(getGetThesisQueryKey(), updateResult.updated);
      },
    });
  };

  if (thesisQuery.isLoading) return <LoadingState />;
  if (thesisQuery.isError) return <main className="main-content"><PageIntro title="The account record could not be loaded." /><ErrorNotice onRetry={() => void thesisQuery.refetch()} /></main>;
  if (!thesisQuery.data) return <main className="main-content"><PageIntro title="Call Summary & Action Items" /><EmptyState /></main>;

  const thesis = normalizeWorkspace(thesisQuery.data);

  return (
    <main className="main-content">
      <PageIntro
        title="Call Summary & Action Items"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />
      {result ? (
        <div className="fade-in mt-[24px]">
          <UpdateResult result={result} />
        </div>
      ) : (
        <div className="fade-in summary-layout">
          <div className="panel overflow-hidden">
            <div className="p-5 bg-[var(--section-header-bg)] border-b border-[var(--line)] flex items-center justify-between">
              <div className="text-body-strong">NBM · Oct 10, 2026</div>
              <MetadataRail sources={['Gong']} contributor="AI" />
            </div>

            <div className="flex flex-col gap-0">
              
              <section className="border-b border-[var(--line)]">
                <SectionHeader title="Call Recap" metadata={getContributor('recap', undefined) && <MetadataRail contributor={getContributor('recap')} />} />
                <div className="p-5">
                  <EditableTextarea editMode={editMode} value={val('recap', defaultRecap)} onChange={v => updateLocal('recap', v)} />
                </div>
              </section>

              <section className="border-b border-[var(--line)] bg-[var(--paper-bright)]">
                <SectionHeader title="Key Points" />
                <div className="px-5 pt-3 pb-3 flex flex-col border-b border-[var(--line)]">
                  {[
                    ['Application / Use Case', 'kp-1', 'Two selected internal workflow applications will define the initial pilot scope.'],
                    ['Pain / Impact', 'kp-2', 'Selected applications currently take 6–8 weeks and consume 40–60 central-engineering hours.'],
                    ['Metrics', 'kp-3', 'Target ≤2 weeks and <20 engineering hours per selected application; adoption target is 25 builders across 3 business units.'],
                    ['Desired State', 'kp-4', 'Faster governed application delivery with less dependence on central engineering.'],
                    ['Solution Requirements', 'kp-5', 'Existing systems remain authoritative; enterprise identity, permissions, private access, auditability, integrations, security controls, and governed publishing are required.'],
                    ['Potential Champion', 'kp-6', 'Jordan will coordinate Enterprise Technology and Security and support the Technical Deep Dive; Champion status remains a Hypothesis pending Economic Buyer access and full criteria.'],
                    ['New Path to Revenue / Budget', 'kp-7', 'A potential Enterprise Technology innovation-budget path was identified; Economic Buyer approval is still required.'],
                    ['Compelling Event', 'kp-8', 'Pilot recommendation required before the next Enterprise Technology planning cycle.']
                  ].map(([label, key, defaultValue]) => (
                    <div key={key} className="divider-row-shell responsive-data-row">
                      <div><RowLabel>{label}</RowLabel></div>
                      <div className="flex-1 min-w-0">
                        <EditableTextarea editMode={editMode} value={val(key, defaultValue)} onChange={v => updateLocal(key, v)} />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-5">
                  <div className="mb-3"><SubgroupHeader>Decisions / Agreements</SubgroupHeader></div>
                  <div className="text-body leading-[1.6]">
                    {editMode ? (
                      <EditableTextarea editMode={editMode} value={val('decisions', 'Pilot will focus on two internal workflow applications.\nExisting systems of record remain authoritative.\nEnterprise Technology / Security requirements must be validated before production use.\nProceed to a Technical Deep Dive.')} onChange={v => updateLocal('decisions', v)} />
                    ) : (
                      <ul className="list-disc pl-4 grid gap-1.5 marker:text-[var(--ink-soft)] text-body">
                        {val('decisions', 'Pilot will focus on two internal workflow applications.\nExisting systems of record remain authoritative.\nEnterprise Technology / Security requirements must be validated before production use.\nProceed to a Technical Deep Dive.').split('\n').map((l, i) => <li key={i}>{l}</li>)}
                      </ul>
                    )}
                  </div>
                </div>
              </section>

              <section className="border-b border-[var(--line)]">
                <SectionHeader title="Action Items" />
                <div className="px-5 pt-5 pb-3">
                  <div className="action-table-desktop overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr>
                          <th className="pb-3 font-normal border-b border-[var(--line)] w-[40%]"><FieldLabel>ACTION</FieldLabel></th>
                          <th className="pb-3 font-normal border-b border-[var(--line)] w-[25%]"><FieldLabel>OWNER</FieldLabel></th>
                          <th className="pb-3 font-normal border-b border-[var(--line)] w-[20%]"><FieldLabel>DUE</FieldLabel></th>
                          <th className="pb-3 font-normal border-b border-[var(--line)] w-[15%]"><FieldLabel>STATUS</FieldLabel></th>
                        </tr>
                      </thead>
                      <tbody className="align-top">
                        {currentActions.map((item, index) => (
                          <tr key={item.id} className="border-b border-[var(--line)] last:border-0">
                            <td className="py-2 pr-4">
                              <div className="flex items-start gap-1 text-body">
                                <span className={editMode ? "shrink-0 pt-2" : "shrink-0"}>{index + 1}.</span>
                                <div className="min-w-0 flex-1">
                                  {editMode ? (
                                    <textarea rows={2} className="w-full resize-none rounded border border-[var(--line)] p-2 text-body" value={item.action} onChange={e => updateActionItem(item.id, 'action', e.target.value)} />
                                  ) : (
                                    item.action
                                  )}
                                </div>
                              </div>
                            </td>
                             <td className="py-2 pr-4">
                              {editMode ? (
                                <textarea rows={2} className="w-full resize-none rounded border border-[var(--line)] p-2 text-body" value={item.owner} onChange={e => updateActionItem(item.id, 'owner', e.target.value)} />
                              ) : (
                                <div className="text-meta text-[var(--ink-soft)]">{item.owner}</div>
                              )}
                            </td>
                             <td className="py-2 pr-4">
                              {editMode ? (
                                <input className="w-full rounded border border-[var(--line)] p-2 text-body" value={item.dueDate} onChange={e => updateActionItem(item.id, 'dueDate', e.target.value)} />
                              ) : (
                                <div className="text-meta text-[var(--ink-soft)]">{item.dueDate}</div>
                              )}
                            </td>
                             <td className="py-2 pr-4">
                              {editMode ? (
                                <div className="flex gap-2 items-center">
                                  <select className="w-full rounded border border-[var(--line)] p-2 text-body" value={item.status} onChange={e => updateActionItem(item.id, 'status', e.target.value)}>
                                    <option>Open</option>
                                    <option>Pending</option>
                                    <option>Completed</option>
                                  </select>
                                  <button className="flex h-8 w-8 items-center justify-center rounded text-[var(--rose)] hover:bg-[var(--rose-soft)] transition-colors shrink-0" onClick={() => removeActionItem(item.id)}>
                                    <Trash size={14} />
                                  </button>
                                </div>
                              ) : (
                                <div className="text-meta text-[var(--ink-soft)]">{item.status}</div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="action-records-mobile">
                    {currentActions.map((item, index) => (
                      <article key={item.id} className="claim-card">
                        <div className="claim-card-header">
                          <div className="flex min-w-0 items-start gap-1 text-body">
                            <span className="shrink-0">{index + 1}.</span>
                            <span className="min-w-0">{item.action}</span>
                          </div>
                          <span className="text-meta">{item.status}</span>
                        </div>
                        <div className="grid gap-3">
                          <div><FieldLabel>Owner</FieldLabel><div className="text-body mt-2">{item.owner}</div></div>
                          <div><FieldLabel>Due</FieldLabel><div className="text-body mt-2">{item.dueDate}</div></div>
                        </div>
                      </article>
                    ))}
                  </div>
                  {editMode && (
                    <button className="mt-4 flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[.05em] text-[var(--cobalt)] hover:underline" onClick={addActionItem}>
                      <Plus size={12} /> Add action item
                    </button>
                  )}
                </div>
              </section>

              <section className="border-b border-[var(--line)]">
                <SectionHeader title="AE Notes" metadata={getContributor('aeNotes', undefined) && <MetadataRail contributor="AE Added" />} />
                <div className="p-5">
                  <EditableTextarea editMode={editMode} value={val('aeNotes', '')} onChange={v => updateLocal('aeNotes', v)} />
                  {!val('aeNotes', '') && !editMode && <button className="flex items-center gap-1.5 text-body font-medium text-[var(--ink-soft)] hover:text-[var(--cobalt)] transition-colors" onClick={handleEdit}><Plus size={14} /> Your notes here</button>}
                </div>
              </section>

              <section>
                <SectionHeader title="Follow-up Email" />
                <div className="p-5">
                  {editMode ? (
                    <EditableTextarea editMode={editMode} value={val('email', defaultEmail)} onChange={v => updateLocal('email', v)} className="min-h-[160px]" />
                  ) : (
                    <div className="text-body text-[var(--ink)]">
                      {val('email', defaultEmail).split('\n').map((l, i) => <div key={i} className="min-h-[1.5em]">{l}</div>)}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>

          <div className="sticky top-6 h-max">
            <div className="panel overflow-hidden bg-[var(--paper-bright)]" data-testid="card-update-preview">
              <SectionHeader title="Update Sales Artifacts" />
              <div className="p-4">
                <p className="text-body text-[var(--ink-soft)] text-[12px] leading-snug">Apply what we learned in the NBM across the sales artifacts.</p>

                <div className="mt-4 border-t border-[var(--line)] pt-4">
                  <ul className="grid gap-2.5 text-body-strong text-[13px]">
                    <li className="flex items-center gap-2"><Check size={14} className="text-[var(--sage, #1E5A35)]"/> Discovery Template</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-[var(--sage, #1E5A35)]"/> Value Hypothesis</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-[var(--sage, #1E5A35)]"/> 3 Whys</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-[var(--sage, #1E5A35)]"/> Metrics</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-[var(--sage, #1E5A35)]"/> Follow-up Email</li>
                  </ul>
                </div>

                {mutation.isError && <div className="notice notice-error mt-4 p-2 text-[12px]"><TriangleAlert size={14} /> Update failed. Try again.</div>}

                <div className="mt-4 border-t border-[var(--line)] pt-4">
                  <button className="button button-primary w-full shadow-sm" onClick={handleUpdate} disabled={mutation.isPending}>
                    {mutation.isPending ? <><RefreshCw size={14} className="animate-spin" /> Updating</> : <>Update Sales Artifacts <ArrowRight size={14} /></>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
