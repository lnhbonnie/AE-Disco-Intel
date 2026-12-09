import { useState, useRef, useEffect } from 'react';
import { PhoneCall, Layers, MoveUpRight, Cloud, Linkedin, FileText } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type Integration = 'Salesforce' | 'Gong' | 'LinkedIn' | 'Clay' | 'CompanySources';

export function ConnectedStack({ account }: { account: string }) {
  const [openPanel, setOpenPanel] = useState<Integration | null>(null);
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
        <div className="px-2 relative">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-transparent text-[var(--ink-soft)] opacity-60 overflow-hidden" aria-disabled="true">
              <FileText size={16} className="shrink-0" />
              <span className="text-nav-text whitespace-nowrap overflow-hidden text-ellipsis">10-K / Annual Report</span>
            </div>
            <button
              className="flex items-center gap-2 px-2 py-1 text-nav-text text-[var(--ink)] hover:text-[var(--cobalt)] transition-colors w-full text-left"
              onClick={() => setOpenPanel(openPanel === 'CompanySources' ? null : 'CompanySources')}
            >
              More ▾
            </button>
          </div>

          {openPanel === 'CompanySources' && (
            <div className="absolute bottom-full left-0 mb-3 w-[260px] rounded-lg border border-[var(--line)] bg-white p-4 shadow-[0_12px_32px_rgba(24,25,27,0.18)] z-50">
              <div className="text-[12px] leading-[1.6] text-[var(--ink)]">
                <ul className="grid gap-2 mb-4 list-disc pl-4 marker:text-[var(--ink-soft)]">
                  <li><a href="https://www.deloitte.com/global/en/about/impact.html" target="_blank" rel="noopener noreferrer" className="hover:underline">Deloitte Global Impact Report</a></li>
                  <li><a href="https://www.deloitte.com/global/en/about/press-room.html" target="_blank" rel="noopener noreferrer" className="hover:underline">Official Deloitte announcements</a></li>
                  <li><a href="https://www2.deloitte.com/us/en/pages/technology/articles/technology-strategy-and-innovation.html" target="_blank" rel="noopener noreferrer" className="hover:underline">Deloitte strategy / technology materials</a></li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
