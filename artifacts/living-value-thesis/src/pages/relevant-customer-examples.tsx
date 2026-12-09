import { PageIntro } from '@/components/shared';
import { FileText } from 'lucide-react';

export default function RelevantCustomerExamplesPage() {
  return (
    <main className="main-content fade-in">
      <PageIntro title="Relevant Customer Examples" />
      <div className="empty-state">
        <div className="empty-mark"><FileText size={20} /></div>
        <h2 className="text-section-title mb-3">No supported examples available</h2>
        <p className="text-body text-[var(--ink-soft)] max-w-[480px]">
          Customer proof will appear here only when it is backed by a trustworthy customer record.
        </p>
      </div>
    </main>
  );
}
