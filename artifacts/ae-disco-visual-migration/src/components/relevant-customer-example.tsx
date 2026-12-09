import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { EditableTextarea, ManualBadge, MetadataRail, NamedValue, SecondaryButton } from './shared';

export function RelevantCustomerExample({
  editMode,
  updateLocal,
  val,
  getContributor,
}: {
  editMode?: boolean;
  updateLocal?: (key: string, value: string) => void;
  val?: (key: string, defaultValue: string) => string;
  getContributor?: (key: string, defaultValue?: string) => string | undefined;
}) {
  const [notice, setNotice] = useState('');
  const getValue = (key: string, defaultValue: string) => val ? val(key, defaultValue) : defaultValue;
  const notes = getValue('customer-example-notes', '');

  return (
    <div className="panel panel-pad mb-[24px]" data-testid="card-relevant-customer-example">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-1">
          <NamedValue>Company X</NamedValue>
          <span className="text-meta">(Deloitte lookalike)</span>
        </div>
        <div className="flex items-center gap-2">
          <MetadataRail sources={['Salesforce']} contributor="AI" />
          {!editMode && (
            <SecondaryButton type="button" onClick={() => setNotice('No additional seeded customer example is available in this deterministic demo.')}>
              <RefreshCw size={12} /> Choose Another
            </SecondaryButton>
          )}
        </div>
      </div>
      <div className="mt-1">
        <span className="text-supporting">Industry · Company Size</span>
      </div>
      {notice && <div className="mt-2 text-right text-[11px] text-[var(--ink-soft)]" role="status">{notice}</div>}

      <div className="mt-3 border-t border-[var(--line)] pt-3">
        <div className="text-field-label text-[var(--ink-soft)]">Matched on</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {['Same problem', 'Similar size', 'Similar industry'].map((reason) => (
            <span className="rounded-full border border-[var(--line)] bg-[var(--paper-bright)] px-3 py-1 text-[10px] font-semibold text-[var(--ink-soft)]" key={reason}>{reason}</span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {[
          ['Customer situation', 'customer-situation'],
          ['How Replit helped', 'replit-help'],
          ['Measurable result', 'measurable-result'],
        ].map(([label, key]) => (
          <div key={key} className="rounded-lg border border-[var(--line)] bg-[var(--paper-bright)] p-4">
            <div className="mb-2 text-body-strong">{label}</div>
            <EditableTextarea
              editMode={editMode}
              value={getValue(key, 'Retrieve from record')}
              onChange={updateLocal ? (value) => updateLocal(key, value) : undefined}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-5 border-t border-[var(--line)] pt-4 md:grid-cols-2">
        <div>
          <div className="mb-2">
            <div className="text-field-label text-[var(--ink-soft)]">AE Notes</div>
          </div>
          <div className="min-h-[72px] rounded border border-[var(--line)] bg-[var(--paper-bright)] p-4">
            {editMode || notes ? <EditableTextarea
              editMode={editMode}
              value={notes}
              onChange={updateLocal ? (value) => updateLocal('customer-example-notes', value) : undefined}
            /> : <span className="text-body text-[var(--ink-soft)]">+ Your notes here</span>}
          </div>
          {!editMode && getContributor?.('customer-example-notes') && notes !== '' && (
            <div className="mt-3"><ManualBadge label={getContributor('customer-example-notes')!} /></div>
          )}
        </div>
        <div>
          <div className="mb-2">
            <div className="text-field-label text-[var(--ink-soft)]">Talk Track</div>
          </div>
          <div className="min-h-[72px] rounded border border-[var(--line)] bg-[var(--paper-bright)] p-4">
            <span className="text-body text-[var(--ink-soft)]">Coming in v2</span>
          </div>
        </div>
      </div>
    </div>
  );
}