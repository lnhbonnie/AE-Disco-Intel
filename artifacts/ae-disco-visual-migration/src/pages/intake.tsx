import { useState, FormEvent } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { useGenerateThesis, getGetThesisQueryKey } from '@workspace/api-client-react';
import { ArrowRight, RefreshCw, Info } from 'lucide-react';
import { PageIntro, ErrorNotice } from '@/components/shared';
import { useLocalState } from '@/hooks/use-local-state';

const initialForm = {
  account: 'Deloitte',
  buyer: 'Primary Contact',
  handoffNotes: '',
  researchFacts: '',
  currentWorkflow: '',
  sellerNotes: '',
  knownStakeholders: '',
};

export default function IntakePage() {
  const [, setLocation] = useLocation();
  const client = useQueryClient();
  const mutation = useGenerateThesis();
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');
  const updateField = (field: keyof typeof initialForm, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const [salesMotion, setSalesMotion] = useLocalState('sales-motion', 'Land');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.account.trim() || !form.buyer.trim()) {
      setFormError('Account and primary contact are required.');
      return;
    }
    setFormError('');
    mutation.mutate({
      data: {
        account: form.account.trim(),
        buyer: form.buyer.trim(),
        handoffNotes: form.handoffNotes.trim(),
        researchFacts: form.researchFacts.split('\n').map((fact) => fact.trim()).filter(Boolean),
        currentWorkflow: form.currentWorkflow.trim(),
        sellerNotes: form.sellerNotes.trim(),
        knownStakeholders: form.knownStakeholders.split('\n').map((line) => {
          const [context, ...rest] = line.split('|');
          const [nameOrRole, ...roleParts] = context.trim().split('—');
          const role = roleParts.length ? roleParts.join('—').trim() : nameOrRole.trim();
          const name = roleParts.length ? nameOrRole.trim() : undefined;
          return { name, role, whatWeKnow: rest.join('|').trim() };
        }).filter((stakeholder) => stakeholder.role && stakeholder.whatWeKnow),
      },
    }, {
      onSuccess: (workspace) => {
        client.setQueryData(getGetThesisQueryKey(), workspace);
        setLocation('/');
      },
    });
  };

  return (
    <main className="main-content">
      <PageIntro title="Discovery Template" subtitle="" />
      {mutation.isError && <ErrorNotice />}
      {formError && <div className="notice notice-error" data-testid="status-intake-error"><Info size={16} />{formError}</div>}
      <div className="form-layout">
        <form className="panel form-card" onSubmit={handleSubmit} data-testid="form-evidence-intake">
          <div className="panel-heading">
            <div><div className="panel-kicker">XDR-qualified SQL context</div><h2 className="panel-title">Discovery Template</h2></div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="account">Account</label>
              <input id="account" value={form.account} onChange={(event) => updateField('account', event.target.value)} placeholder="e.g. Deloitte" data-testid="input-account" />
            </div>
            <div className="field">
              <label htmlFor="buyer">Primary Contact</label>
              <input id="buyer" value={form.buyer} onChange={(event) => updateField('buyer', event.target.value)} placeholder="e.g. Need Further Discovery" data-testid="input-buyer" />
            </div>
            <div className="field field-full">
              <label htmlFor="salesMotion">Sales Motion</label>
              <select
                id="salesMotion"
                value={salesMotion}
                onChange={(event) => setSalesMotion(event.target.value)}
                data-testid="input-sales-motion"
              >
                <option value="Land">Land</option>
                <option value="Expand">Expand</option>
                <option value="Migrate">Migrate</option>
                <option value="Replace">Replace</option>
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="handoffNotes">Handoff notes</label>
              <textarea id="handoffNotes" value={form.handoffNotes} onChange={(event) => updateField('handoffNotes', event.target.value)} placeholder="The team is consolidating internal tools after a year of fragmented delivery..." data-testid="input-handoff-notes" />
            </div>
            <div className="field field-full">
              <label htmlFor="researchFacts">Research facts</label>
              <small>One sourced fact per line.</small>
              <textarea id="researchFacts" value={form.researchFacts} onChange={(event) => updateField('researchFacts', event.target.value)} placeholder={'Describe the current state.'} data-testid="input-research-facts" />
            </div>
            <div className="field field-full">
              <label htmlFor="currentWorkflow">Current state / workflow</label>
              <textarea id="currentWorkflow" value={form.currentWorkflow} onChange={(event) => updateField('currentWorkflow', event.target.value)} placeholder="Describe how work moves from idea to production today, including the seams..." data-testid="input-current-workflow" />
            </div>
            <div className="field field-full">
              <label htmlFor="sellerNotes">AE working notes <span className="font-normal text-[var(--ink-soft)]">(optional)</span></label>
              <textarea id="sellerNotes" value={form.sellerNotes} onChange={(event) => updateField('sellerNotes', event.target.value)} placeholder="What feels important, but is not yet proven?" data-testid="input-seller-notes" />
            </div>
            <div className="field field-full">
              <label htmlFor="knownStakeholders">Known people <span className="font-normal text-[var(--ink-soft)]">(optional)</span></label>
              <small>One per line: <span>Name — Role | What you know</span>.</small>
              <textarea id="knownStakeholders" value={form.knownStakeholders} onChange={(event) => updateField('knownStakeholders', event.target.value)} placeholder={'Need Further Discovery'} data-testid="input-known-stakeholders" />
            </div>
          </div>
          <div className="form-actions">
            <span className="form-hint">{mutation.isPending ? 'Reading the account and drafting the prep view…' : 'The current account intelligence will be saved.'}</span>
            <button className="button button-primary" disabled={mutation.isPending} type="submit" data-testid="button-generate-thesis">
              {mutation.isPending ? <><RefreshCw size={14} className="animate-spin" /> Preparing account</> : <>Create discovery template <ArrowRight size={14} /></>}
            </button>
          </div>
        </form>
        <aside className="form-aside" data-testid="card-intake-guidance">
          <div className="aside-mark">01</div>
          <h3>Account Setup</h3>
          <p>Give the workspace enough texture to distinguish a sourced fact from the value story you still need to validate with the customer.</p>
        </aside>
      </div>
    </main>
  );
}
