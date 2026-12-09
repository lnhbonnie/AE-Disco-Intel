import { ReactNode, useState, type ButtonHTMLAttributes } from 'react';
import { TriangleAlert, FileText, ArrowRight, Cloud, PhoneCall, Linkedin, Layers, Info, Landmark } from 'lucide-react';
import { Link } from 'wouter';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { CanonicalClaimMetadata } from '@/lib/canonical-claims';
import { sortSources, toVisibleValidation } from '@/lib/canonical-claims';

export function visibleState(state: string) {
  return toVisibleValidation(state);
}

function stateColor(state: string) {
  const visible = visibleState(state);
  if (visible === 'Validated') return 'text-[#1E5A35] bg-[#E2F4EB] border-[#B4E0C9]';
  if (visible === 'Need Further Discovery') return 'text-[#C62828] bg-[#FAEBEB] border-[#ECAEAE]';
  return 'text-[#B95000] bg-[#FDF2E3] border-[#F0D5B1]';
}

export function StatePill({ state }: { state: string }) {
  const label = visibleState(state);
  return (
    <span
      className={`inline-flex items-center h-[22px] px-2 text-badge-text whitespace-nowrap shrink-0 rounded-full border ${stateColor(state)}`}
      data-testid={`status-${label.toLowerCase().replaceAll(' ', '-')}`}
    >
      {label}
    </span>
  );
}

const sourceNames: Record<string, string> = {
  Salesforce: 'Salesforce',
  Gong: 'Gong',
  'LinkedIn Sales Navigator': 'LinkedIn Sales Navigator',
  Clay: 'Clay',
  'Deloitte Global Impact Report': 'Deloitte Global Impact Report',
  'Official Deloitte announcements': 'Official Deloitte announcements',
  'Deloitte strategy / technology materials': 'Deloitte strategy / technology materials',
};

const SourceIcon = ({ source }: { source: string }) => {
  if (source.includes('Salesforce')) return <Cloud size={14} style={{ color: '#00A1E0' }} />;
  if (source.includes('Gong')) return <PhoneCall size={14} style={{ color: '#6845c4' }} />;
  if (source.includes('LinkedIn')) return <Linkedin size={14} style={{ color: '#0077b5' }} />;
  if (source.includes('Clay')) return <Layers size={14} style={{ color: '#000000' }} />;
  if (source.includes('Deloitte')) return <FileText size={14} className="text-[var(--ink)]" />;
  return <FileText size={14} className="text-[var(--ink-soft)]" />;
};

export function SourceChips({ sources }: { sources: string[] }) {
  const uniqueSources = sortSources(sources);

  if (uniqueSources.length === 0) return null;

  const displaySources = uniqueSources.slice(0, 3);
  const overflowSources = uniqueSources.slice(3);

  return (
    <div className="flex flex-wrap gap-[4px]">
      {displaySources.map((source) => (
        <Tooltip key={source}>
          <TooltipTrigger asChild>
            <div className="flex items-center justify-center w-[22px] h-[22px] shrink-0 border border-[var(--line)] rounded-full bg-[var(--paper-bright)] hover:bg-[var(--paper)] transition-colors cursor-pointer">
              <SourceIcon source={source} />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-[12px]">{sourceNames[source] ?? source}</p>
          </TooltipContent>
        </Tooltip>
      ))}
      {overflowSources.length > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center justify-center h-[22px] px-[6px] shrink-0 border border-[var(--line)] rounded-full bg-[var(--paper-bright)] hover:bg-[var(--paper)] transition-colors cursor-pointer text-[12px] font-medium text-[var(--ink-soft)]">
              +{overflowSources.length}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="grid gap-1">
              {overflowSources.map(s => (
                <p key={s} className="text-[12px]">{sourceNames[s] ?? s}</p>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

export function AIBadge() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="evidence-badge cursor-help">
          AI
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-utility">App-generated exact wording</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function ManualBadge({ label }: { label: string }) {
  return (
    <span className="evidence-badge">
      {label}
    </span>
  );
}

export function MetadataRail({
  status,
  contributor,
  sources,
  isAI,
  metadata,
  className = ""
}: {
  status?: string,
  contributor?: string,
  sources?: string[],
  isAI?: boolean,
  metadata?: CanonicalClaimMetadata,
  className?: string
}) {
  // Determine if it's AI generated (either explicitly passed or implied from legacy contributor string)
  const resolvedSources = metadata?.sources ?? sources;
  const resolvedStatus = metadata?.validation ?? status;
  const showAI = metadata ? metadata.isAI : Boolean(isAI || (contributor && contributor.includes('AI')));
  const showManual = metadata?.displayedAuthorship === 'AE Edited'
    ? 'AE Edited'
    : contributor && !showAI && contributor !== 'System' ? contributor : null;

  return (
    <div className={`metadata-rail flex flex-nowrap items-center gap-[8px] justify-end shrink-0 ${className}`}>
      {resolvedSources && resolvedSources.length > 0 && <SourceChips sources={resolvedSources} />}
      {showAI && <AIBadge />}
      {showManual && <ManualBadge label={showManual} />}
      {resolvedStatus && <StatePill state={resolvedStatus} />}
    </div>
  );
}

export function EditableTextarea({
  editMode,
  value,
  onChange,
  className = "",
  variant = "body"
}: {
  editMode?: boolean;
  value: string;
  onChange?: (v: string) => void;
  className?: string;
  variant?: "body" | "discovery";
}) {
  const semanticClass = variant === "discovery" ? "text-discovery-value" : "text-body";
  if (editMode && onChange) {
    return (
      <textarea
        className={`w-full rounded border border-[var(--line)] bg-[var(--paper-bright)] p-2 ${semanticClass} outline-none focus:border-[var(--ochre)] ${className}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={Math.max(2, value.split('\n').length)}
      />
    );
  }
  return <p className={`${semanticClass} ${className}`}>{value}</p>;
}

export function PageIntro({
  title,
  subtitle,
  action,
  editMode,
  onEdit,
  onSave,
  onCancel
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  editMode?: boolean;
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
}) {
  return (
    <div className="page-intro">
      <div>
        <h1 className="text-page-title" data-testid={`text-page-title-${title.toLowerCase().replaceAll(' ', '-')}`}>{title}</h1>
        {subtitle && <p className="text-body text-[var(--ink-soft)] mt-2 max-w-[640px]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {onEdit && !editMode && (
            <UtilityAction onClick={onEdit}>Edit</UtilityAction>
        )}
        {editMode && onSave && onCancel && (
          <>
            <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
            <PrimaryButton onClick={onSave}>Save</PrimaryButton>
          </>
        )}
        {action}
      </div>
    </div>
  );
}

type SemanticTextProps = { children: ReactNode; className?: string };
export const PageTitle = ({ children, className = '' }: SemanticTextProps) => <h1 className={`text-page-title ${className}`}>{children}</h1>;

export function SectionHeader({ 
  title, 
  children,
  metadata, 
  className = '' 
}: { 
  title?: ReactNode;
  children?: ReactNode;
  metadata?: ReactNode;
  className?: string;
}) {
  const content = title || children;
  return (
    <div className={`bg-[var(--section-header-bg)] px-5 py-[20px] flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] ${className}`}>
      <h2 className="text-section-title m-0 p-0 leading-[1.3] font-bold text-[var(--text-primary)] min-w-0 break-words">{content}</h2>
      {metadata && <div className="shrink-0 flex items-center justify-end ml-auto">{metadata}</div>}
    </div>
  );
}

export const SubgroupHeader = ({ children, className = '' }: SemanticTextProps) => <h3 className={`text-subgroup-header m-0 ${className}`}>{children}</h3>;
export const FieldLabel = ({ children, className = '' }: SemanticTextProps) => <span className={`text-field-label ${className}`}>{children}</span>;
export const RowLabel = ({ children, className = '' }: SemanticTextProps) => <span className={`text-row-label ${className}`}>{children}</span>;
export const NamedValue = ({ children, className = '' }: SemanticTextProps) => <span className={`text-named-value ${className}`}>{children}</span>;
export const BodyText = ({ children, className = '' }: SemanticTextProps) => <p className={`text-body ${className}`}>{children}</p>;
export const DiscoveryValue = ({ children, className = '' }: SemanticTextProps) => <span className={`text-discovery-value ${className}`}>{children}</span>;
export const SupportingText = ({ children, className = '' }: SemanticTextProps) => <span className={`text-supporting ${className}`}>{children}</span>;

export function DividerRowShell({ children, className = '' }: SemanticTextProps) {
  return <div className={`divider-row-shell ${className}`}>{children}</div>;
}

export function ClaimList({ children, className = '' }: SemanticTextProps) {
  return <ul className={`claim-list ${className}`}>{children}</ul>;
}

export function ClaimCard({ children, className = '' }: SemanticTextProps) {
  return <article className={`claim-card ${className}`}>{children}</article>;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;
export const PrimaryButton = ({ className = '', ...props }: ButtonProps) => <button className={`button button-primary ${className}`} {...props} />;
export const SecondaryButton = ({ className = '', ...props }: ButtonProps) => <button className={`button button-secondary ${className}`} {...props} />;
export const UtilityAction = ({ className = '', ...props }: ButtonProps) => <button className={`button-utility ${className}`} {...props} />;

export function Breadcrumb({ account, simulated = false }: { account: string; simulated?: boolean }) {
  return (
    <div className="breadcrumb" aria-label="Account context">
      <span>Enterprise Opportunity /</span>
      <strong>{account}</strong>
      {simulated && <span className="breadcrumb-simulated">(Simulated)</span>}
    </div>
  );
}

export function LoadingState() {
  return (
    <main className="main-content">
      <div className="grid gap-[32px]" data-testid="loading-thesis">
        <div className="h-[48px] w-[40%] bg-[var(--paper-deep)] rounded-[6px] animate-pulse" />
        <div className="h-[240px] w-full bg-[var(--paper-deep)] rounded-[6px] animate-pulse" />
        <div className="grid gap-[24px] md:grid-cols-2">
          <div className="h-[160px] w-full bg-[var(--paper-deep)] rounded-[6px] animate-pulse" />
          <div className="h-[160px] w-full bg-[var(--paper-deep)] rounded-[6px] animate-pulse" />
        </div>
      </div>
    </main>
  );
}

export function ErrorNotice({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="notice notice-error" data-testid="status-thesis-error">
      <TriangleAlert size={16} className="mt-0.5 shrink-0" />
      <div className="flex-1">The account record could not be loaded. Your working record is safe to re-open when the connection returns.</div>
      {onRetry && <button className="button button-secondary h-7 px-2 py-1 text-[12px]" onClick={onRetry} data-testid="button-retry-thesis">Retry</button>}
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="empty-state" data-testid="empty-thesis">
      <div className="empty-mark"><FileText size={20} /></div>
      <h2 className="text-section-title mb-3">Start with the account as it is.</h2>
      <p className="text-body text-[var(--ink-soft)] max-w-[480px] mb-6">Capture the qualified handoff, known facts, and current workflow.</p>
      <Link href="/intake" className="button button-primary" data-testid="link-start-intake">
        Build Discovery Template <ArrowRight size={14} />
      </Link>
    </div>
  );
}
