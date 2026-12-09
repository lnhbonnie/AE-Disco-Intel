import { useState, useRef, useEffect, type ReactNode } from 'react';
import { PhoneCall, Layers, MoveUpRight, Cloud, Linkedin, FileText, Search } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useLocation } from 'wouter';
import accountOverviewRaw from '../pages/account-overview.tsx?raw';
import discoveryRaw from '../pages/discovery-template.tsx?raw';
import vhRaw from '../pages/value-hypothesis.tsx?raw';
import whysRaw from '../pages/three-whys.tsx?raw';
import metricsRaw from '../pages/metrics.tsx?raw';
import summaryRaw from '../pages/call-summary.tsx?raw';

function getStaticText(rawCode: string) {
  const matches = rawCode.match(/(?<=>)[^<{}]+(?=<)/g) || [];
  const stringLiterals = (rawCode.match(/["']([^"']{3,})["']/g) || []).map(s => s.slice(1, -1).trim()).filter(s => s.length > 2 && !s.match(/^[a-z\-]+$/));
  return [...matches.map(s => s.trim()).filter(s => s.length > 2), ...stringLiterals].join(' ');
}

function buildSearchIndex(thesis: any) {
  const index: { page: string, path: string, content: string }[] = [];

  index.push({ page: 'Account Overview', path: '/', content: getStaticText(accountOverviewRaw) });
  index.push({ page: 'Discovery Template', path: '/discovery', content: getStaticText(discoveryRaw) });
  index.push({ page: 'Value Hypothesis', path: '/value-hypothesis', content: getStaticText(vhRaw) });
  index.push({ page: '3 Whys', path: '/whys', content: getStaticText(whysRaw) });
  index.push({ page: 'Metrics', path: '/metrics', content: getStaticText(metricsRaw) });
  index.push({ page: 'Call Summary & Action Items', path: '/summary', content: getStaticText(summaryRaw) });

  if (thesis) {
    thesis.meetingOutcomes?.forEach((o: any) => index.push({ page: 'Account Overview', path: '/', content: `${o.title} ${o.rationale} ${o.thesisGapAddressed} ${o.bestPersonOrRoleToValidateWith}` }));
    thesis.discoveryPlan?.forEach((p: any) => index.push({ page: 'Discovery Template', path: '/discovery', content: `${p.question} ${p.whyItMatters} ${p.deeperFollowUp} ${p.bestPersonOrRoleToAsk} ${p.crossCheckWith}` }));
    thesis.topMustAsk?.forEach((m: any) => index.push({ page: 'Discovery Template', path: '/discovery', content: `${m.question} ${m.whyItMatters} ${m.goDeeper} ${m.bestPersonOrRoleToAsk} ${m.crossCheckWith}` }));
    thesis.discoveryGaps?.forEach((g: any) => index.push({ page: 'Discovery Template', path: '/discovery', content: `${g.missing} ${g.why} ${g.question}` }));
    if (thesis.valueHypothesis) {
      Object.values(thesis.valueHypothesis).forEach((v: any) => index.push({ page: 'Value Hypothesis', path: '/value-hypothesis', content: `${v?.title || ''} ${v?.body || ''}` }));
    }
    if (thesis.livingThesis) {
      Object.values(thesis.livingThesis).forEach((arr: any) => arr?.forEach((v: any) => index.push({ page: '3 Whys', path: '/whys', content: `${v?.title || ''} ${v?.body || ''}` })));
    }
  }

  try {
    const claimEdits = JSON.parse(localStorage.getItem('ae-disco-claim-edits') || '{}');
    Object.values(claimEdits).forEach((edit: any) => index.push({ page: 'Edited Content', path: '/', content: edit.value }));
    const pages = [
      { key: 'account-overview', name: 'Account Overview', p: '/' },
      { key: 'discovery-template', name: 'Discovery Template', p: '/discovery' },
      { key: 'value-hypothesis', name: 'Value Hypothesis', p: '/value-hypothesis' },
      { key: 'three-whys', name: '3 Whys', p: '/whys' },
      { key: 'metrics', name: 'Metrics', p: '/metrics' },
      { key: 'call-summary', name: 'Call Summary & Action Items', p: '/summary' }
    ];
    pages.forEach(({key, name, p}) => {
      const pageEdits = JSON.parse(localStorage.getItem(`ae-disco-edits-${key}`) || '{}');
      Object.values(pageEdits).forEach((val: any) => {
        if (typeof val === 'string') index.push({ page: name, path: p, content: val });
      });
    });
  } catch (e) {}

  return index;
}

type Integration = 'Salesforce' | 'Gong' | 'LinkedIn' | 'Clay';

export function ConnectedStack({ account, thesis, examplesLink }: { account: string, thesis?: any, examplesLink?: ReactNode }) {
  const [openPanel, setOpenPanel] = useState<Integration | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{page: string, path: string, preview: string}[]>([]);
  const [, setLocation] = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenPanel(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const term = searchQuery.toLowerCase();
    const index = buildSearchIndex(thesis);
    const results: {page: string, path: string, preview: string}[] = [];
    index.forEach(item => {
      const lowerContent = item.content.toLowerCase();
      const matchIdx = lowerContent.indexOf(term);
      if (matchIdx !== -1 && !results.find(r => r.page === item.page)) {
        const start = Math.max(0, matchIdx - 20);
        const end = Math.min(item.content.length, matchIdx + term.length + 40);
        let preview = item.content.slice(start, end).replace(/\s+/g, ' ').trim();
        if (start > 0) preview = '...' + preview;
        if (end < item.content.length) preview = preview + '...';
        results.push({ page: item.page, path: item.path, preview });
      }
    });
    setSearchResults(results.slice(0, 5));
  }, [searchQuery, thesis]);

  const stackItems = [
    { id: 'Salesforce' as Integration, Icon: Cloud, label: 'Salesforce', color: '#00A1E0' },
    { id: 'Gong' as Integration, Icon: PhoneCall, label: 'Gong', color: '#6845c4' },
    { id: 'LinkedIn' as Integration, Icon: Linkedin, label: 'LinkedIn Sales Navigator', color: '#0077b5' },
    { id: 'Clay' as Integration, Icon: Layers, label: 'Clay', color: '#000000' }
  ];

  return (
    <div className="mt-auto" ref={containerRef}>
      <div className="mb-5">
        <div className="text-sidebar-section-label mb-3 px-2">Connected Stack</div>
        <div className="flex items-center gap-2 px-2 relative">
          {stackItems.map(item => {
            const Icon = item.Icon;
            const isOpen = openPanel === item.id;
            return (
              <div key={item.id} className="relative">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-all ${isOpen ? 'bg-[var(--paper)] border-[var(--line)] shadow-sm' : 'border-transparent bg-transparent hover:bg-[var(--paper)]'}`}
                      onClick={() => setOpenPanel(isOpen ? null : item.id)}
                    >
                      <Icon size={16} style={{ color: item.color }} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-[12px]">{item.label}</p>
                  </TooltipContent>
                </Tooltip>

                {isOpen && (
                  <div className="absolute bottom-full left-0 mb-3 w-[260px] rounded-lg border border-[var(--line)] bg-white p-4 shadow-[0_12px_32px_rgba(24,25,27,0.18)] z-50">
                    <div className="flex items-center gap-2 mb-3 border-b border-[var(--line)] pb-3">
                      <Icon size={14} style={{ color: item.color }} />
                      <span className="text-[12px] font-semibold text-[var(--ink)]">{item.label} · {account}</span>
                    </div>

                    {item.id === 'Salesforce' && (
                      <div className="text-[12px] leading-[1.6] text-[var(--ink-soft)]">
                        <ul className="grid gap-2 mb-4 list-disc pl-4 marker:text-[var(--ink-soft)]">
                          <li>Account</li>
                          <li>Opportunity</li>
                          <li>Contacts</li>
                          <li>Prior activity</li>
                        </ul>
                        <button className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[.06em] text-[var(--cobalt)] hover:underline" onClick={() => setOpenPanel(null)}>
                          Open {account} Opportunity in Salesforce <MoveUpRight size={12} />
                        </button>
                      </div>
                    )}

                    {item.id === 'Gong' && (
                      <div className="text-[12px] leading-[1.6] text-[var(--ink-soft)]">
                        <ul className="grid gap-2 mb-4 list-disc pl-4 marker:text-[var(--ink-soft)]">
                          <li>XDR Call · Aug 28, 2026</li>
                          <li>NBM Call · Oct 10, 2026</li>
                        </ul>
                        <button className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[.06em] text-[var(--cobalt)] hover:underline" onClick={() => setOpenPanel(null)}>
                          Open {account} Call Context in Gong ↗
                        </button>
                      </div>
                    )}

                    {item.id === 'LinkedIn' && (
                      <div className="text-[12px] leading-[1.6] text-[var(--ink-soft)]">
                        <ul className="grid gap-2 mb-4 list-disc pl-4 marker:text-[var(--ink-soft)]">
                          <li>Jordan Lee · Managing Director, Enterprise Technology</li>
                          <li>Other identified stakeholders</li>
                        </ul>
                        <button className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[.06em] text-[var(--cobalt)] hover:underline" onClick={() => setOpenPanel(null)}>
                          Open Jordan Lee in LinkedIn Sales Navigator <MoveUpRight size={12} />
                        </button>
                      </div>
                    )}

                    {item.id === 'Clay' && (
                      <div className="text-[12px] leading-[1.6] text-[var(--ink-soft)]">
                        <ul className="grid gap-2 mb-4 list-disc pl-4 marker:text-[var(--ink-soft)]">
                          <li>Account Research</li>
                          <li>Business Priorities</li>
                          <li>Company / technology context</li>
                        </ul>
                        <button className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[.06em] text-[var(--cobalt)] hover:underline" onClick={() => setOpenPanel(null)}>
                          Open {account} Account Research in Clay <MoveUpRight size={12} />
                        </button>
                      </div>
                    )}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-sidebar-section-label mb-3 px-2">Company Sources</div>
        <div className="relative">
          <div className="flex flex-col gap-3">
            <div className="px-2">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-transparent text-[var(--ink-soft)] opacity-60 overflow-hidden" aria-disabled="true">
              <FileText size={16} className="shrink-0" />
              <span className="text-nav-text whitespace-nowrap overflow-hidden text-ellipsis">10-K / Annual Report</span>
            </div>
            </div>
            {examplesLink}
            <div className="relative">
              <div className="nav-link focus-within:bg-[var(--paper)]">
                <Search strokeWidth={1.8} className="nav-icon" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (openPanel) setOpenPanel(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchQuery('');
                  }}
                  className="nav-link-label w-full bg-transparent p-0 text-[var(--text-muted)] placeholder:text-[var(--text-muted)] placeholder:opacity-100 focus:outline-none"
                />
              </div>

              {searchQuery.trim().length > 0 && (
                <div className="absolute bottom-full left-0 mb-2 w-[260px] rounded-lg border border-[var(--line)] bg-[var(--paper-bright)] p-2 shadow-[0_12px_32px_rgba(24,25,27,0.18)] z-50">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-soft)] mb-2 px-2">Search Results</div>
                  {searchResults.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {searchResults.map((res, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setLocation(res.path);
                            setSearchQuery('');
                          }}
                          className="text-left px-2 py-1.5 rounded-md hover:bg-[var(--paper)] transition-colors group/res"
                        >
                          <div className="text-[12px] font-medium text-[var(--ink)] group-hover/res:text-[var(--cobalt)]">{res.page}</div>
                          <div className="text-[11px] text-[var(--ink-soft)] truncate mt-0.5">{res.preview}</div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[12px] text-[var(--ink-soft)] px-2 py-2">No results found</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
