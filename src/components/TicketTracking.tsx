import { useEffect, useState } from 'react';
import { Building2, Calendar, Clock, Cpu, MapPin, Search, User } from 'lucide-react';
import type { Ticket } from '../types';
import { CATEGORY_ICONS } from '../lib/uiMaps';
import { formatDateTime } from '../lib/reportUtils';
import { sanitizeSearchTerm } from '../lib/validation';
import { Alert, InstitutionBadge, PriorityBadge, StatusBadge, StatusTimeline } from './Shared';

interface TicketTrackingProps {
  tickets: Ticket[];
  initialQuery?: string;
}

export function TicketTracking({ tickets, initialQuery = '' }: TicketTrackingProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searched, setSearched] = useState(Boolean(initialQuery));

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      setSearched(true);
    }
  }, [initialQuery]);

  const normalized = sanitizeSearchTerm(query).toUpperCase();
  const matches = normalized ? tickets.filter((t) => t.id.toUpperCase().includes(normalized)) : [];

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearched(true);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header>
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#00E5FF]">
          Live Ticket Telemetry
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">Track Your Ticket</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Enter your unique ticket ID (e.g. <code className="font-mono text-[#00E5FF]">CP-NM-26-...</code> or{' '}
          <code className="font-mono text-[#8B5CF6]">CP-NC-26-...</code>) to view priority reasoning and live status.
        </p>
      </header>

      <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearched(false);
            }}
            placeholder="Search by Ticket ID (e.g., CP-NM-26-123456)"
            className="input-cyber pl-10 font-mono"
          />
        </div>
        <button type="submit" className="btn-cyber">
          Locate Ticket
        </button>
      </form>

      {/* Quick-pick recent tickets for easy demo */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Quick inspect:</span>
        {tickets.slice(0, 4).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setQuery(t.id);
              setSearched(true);
            }}
            className="rounded-lg border border-slate-300/80 bg-white/60 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#00E5FF] hover:text-[#00E5FF] dark:border-slate-700 dark:bg-[#101B35]/70 dark:text-slate-300"
          >
            {t.id}
          </button>
        ))}
      </div>

      {searched && matches.length === 0 && (
        <div className="mt-8">
          <Alert title={`No ticket found matching "${sanitizeSearchTerm(query)}"`} variant="error">
            Verify the ticket ID or click one of the recent ticket IDs above.
          </Alert>
        </div>
      )}

      {!searched && matches.length === 0 && (
        <div className="glass-card mt-8 p-10 text-center">
          <Search className="mx-auto h-10 w-10 text-slate-400 opacity-50" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Enter a Ticket ID above to inspect its full resolution timeline.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {matches.map((ticket) => {
          const Icon = CATEGORY_ICONS[ticket.category];
          return (
            <article key={ticket.id} className="glass-card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-[#070B18]/60">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00E5FF]/20 to-[#8B5CF6]/20 text-[#00E5FF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-slate-900 dark:text-white">{ticket.id}</span>
                      <InstitutionBadge institution={ticket.institution} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ticket.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge level={ticket.priorityLevel} score={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </div>

              <div className="grid gap-8 p-6 md:grid-cols-[1fr_280px]">
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Issue Description</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {ticket.description}
                    </p>
                  </div>

                  {ticket.photos && ticket.photos.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Attached Photos</h3>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {ticket.photos.map((src, i) => (
                          <img
                            key={i}
                            src={src}
                            alt={`Ticket ${ticket.id} photo ${i + 1}`}
                            className="h-24 w-24 rounded-xl border border-slate-700 object-cover"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <dl className="grid gap-4 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#070B18]/50 sm:grid-cols-2">
                    <MetaItem icon={Building2} label="Campus Building" value={ticket.building} />
                    <MetaItem icon={MapPin} label="Room / Spot" value={ticket.roomNumber} />
                    <MetaItem icon={Clock} label="Assigned Department" value={ticket.department} />
                    <MetaItem icon={Calendar} label="Submitted On" value={formatDateTime(ticket.createdAt)} />
                    <MetaItem icon={User} label="Reporter" value={ticket.reporterName} />
                  </dl>

                  <div className="rounded-xl border border-[#00E5FF]/25 bg-[#00E5FF]/5 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-cyan-800 dark:text-[#00E5FF]">
                      <Cpu className="h-4 w-4" />
                      Priority Engine Explanation
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {ticket.priorityExplanation}
                    </p>
                  </div>

                  {ticket.resolutionNotes && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Department Notes</p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{ticket.resolutionNotes}</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-200/70 pt-6 dark:border-slate-800 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Progress Timeline
                  </h2>
                  <StatusTimeline
                    status={ticket.status}
                    createdAt={ticket.createdAt}
                    updatedAt={ticket.updatedAt}
                    history={ticket.statusHistory}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function MetaItem({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 flex-none text-[#00E5FF]" aria-hidden="true" />
      <div>
        <dt className="text-[11px] text-slate-400">{label}</dt>
        <dd className="text-xs font-semibold text-slate-800 dark:text-slate-100">{value}</dd>
      </div>
    </div>
  );
}
