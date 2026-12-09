import { useState } from 'react';
import { PageIntro } from '@/components/shared';
import { RelevantCustomerExample } from '@/components/relevant-customer-example';
import { usePageEdit } from '@/hooks/use-page-edit';

export default function RelevantCustomerExamplesPage() {
  const { editMode, setEditMode, edits, getEditedValue, saveEdits } = usePageEdit('customer-examples');
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});

  const handleEdit = () => { setLocalEdits({}); setEditMode(true); };
  const handleCancel = () => { setLocalEdits({}); setEditMode(false); };
  const handleSave = () => { saveEdits(localEdits); setEditMode(false); };
  const updateLocal = (key: string, v: string) => setLocalEdits(prev => ({ ...prev, [key]: v }));
  const val = (key: string, def: string) => editMode && localEdits[key] !== undefined ? localEdits[key] : getEditedValue(key, def);

  return (
    <main className="main-content fade-in examples-page">
      <PageIntro
        title="Relevant Customer Examples"
        editMode={editMode}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
      />
      <RelevantCustomerExample
        editMode={editMode}
        updateLocal={updateLocal}
        val={val}
        getContributor={(key) => edits[key] !== undefined ? 'AE Added' : undefined}
      />
    </main>
  );
}