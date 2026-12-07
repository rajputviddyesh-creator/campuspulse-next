import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  MapPin,
  Megaphone,
  Radio,
  Search,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { AppView, CampusAnnouncement, Institution, Ticket, TicketStats } from '../types';
import { INSTITUTION_DETAILS } from '../types';
import { formatRelativeTime } from '../lib/reportUtils';
import { CampusPulseLogo, InstitutionBadge, PriorityBadge, StatusBadge } from './Shared';

interface HomeViewProps {
  selectedCampus: Institution;
  onSelectCampus: (inst: Institution) => void;
  onNavigate: (view: AppView) => void;
  stats: TicketStats;
  tickets: Ticket[];
  announcements: CampusAnnouncement[];
  onQuickTrack: (ticketId: string) => void;
}

export function HomeView({
  selectedCampus,
  onSelectCampus,
  onNavigate,
  stats,
  tickets,
  announcements,
  onQuickTrack,
}: HomeViewProps) {
  const recentActivity = tickets.slice(0, 5);

  return (
    <div className="space-y-12 pb-16">
      {/* Futuristic Linear/Vercel-style Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-100 via-white to-slate-50 dark:border-white/[0.07] dark:from-[#060913] dark:via-[#0B1120] dark:to-[#060913]">
        <div aria-hidden="true" className="cyber-grid-bg pointer-events-none absolute inset-0 opacity-80" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 top-0 h-96 w-96 rounded-full bg-indigo-500/15 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]"
        />
        {/* Subtle floating particles */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-40">
          <circle cx="14%" cy="24%" r="1.5" fill="#22D3EE" className="animate-pulse" />
          <circle cx="42%" cy="16%" r="1.5" fill="#6366F1" className="animate-pulse" />
          <circle cx="78%" cy="28%" r="2" fill="#22D3EE" className="animate-pulse" />
          <circle cx="64%" cy="72%" r="1.5" fill="#818CF8" className="animate-pulse" />
          <circle cx="26%" cy="80%" r="1.5" fill="#38BDF8" className="animate-pulse" />
        </svg>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-800 dark:text-[#00E5FF]">
              <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              Vishnupuri, Talegaon Dabhade, Pune — 410507
            </div>

            <div className="mt-5">
              <CampusPulseLogo size="lg" />
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem]">
              The Future of{' '}
              <span className="bg-gradient-to-r from-[#00E5FF] via-cyan-400 to-[#8B5CF6] bg-clip-text text-transparent">
                Campus Management
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Unified smart infrastructure command for{' '}
              <strong className="text-slate-900 dark:text-white">NMIET</strong> (Nutan Maharashtra Institute of
              Engineering and Technology) &amp;{' '}
              <strong className="text-slate-900 dark:text-white">NCER</strong> (Nutan College of Engineering and
              Research). Report issues in seconds, visualize campus telemetry, and track resolutions live.
            </p>

            {/* Campus Selector Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Campus:
              </span>
              {(['NMIET', 'NCER'] as const).map((inst) => {
                const active = selectedCampus === inst;
                return (
                  <button
                    key={inst}
                    type="button"
                    onClick={() => onSelectCampus(inst)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                      active
                        ? inst === 'NMIET'
                          ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-cyan-900 shadow-[0_0_16px_rgba(0,229,255,0.25)] dark:text-[#00E5FF]'
                          : 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-violet-900 shadow-[0_0_16px_rgba(139,92,246,0.25)] dark:text-[#C4B5FD]'
                        : 'border-slate-300 bg-white/60 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-[#101B35]/60 dark:text-slate-300'
                    }`}
                  >
                    {inst} — {inst === 'NMIET' ? 'Engineering & Tech' : 'Engineering & Research'}
                  </button>
                );
              })}
            </div>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => onNavigate('student')} className="btn-cyber group">
                <Zap className="h-4 w-4" aria-hidden="true" />
                Report an Issue
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onNavigate('track')} className="btn-ghost-cyber">
                <Search className="h-4 w-4" aria-hidden="true" />
                Track Your Ticket
              </button>
              <button type="button" onClick={() => onNavigate('map')} className="btn-ghost-cyber">
                <MapPin className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Explore Campus
              </button>
            </div>
          </div>

          {/* Animated Smart Campus Graphic */}
          <div className="relative">
            <div className="glass-card relative overflow-hidden p-6">
              <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 dark:border-slate-700/60">
                <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[#00E5FF]">
                  <span className="h-2 w-2 animate-ping rounded-full bg-[#00E5FF]" />
                  CAMPUS TELEMETRY • LIVE
                </span>
                <span className="font-mono text-[11px] text-slate-400">TALEGAON HUB</span>
              </div>

              {/* Stylized animated campus node SVG */}
              <div className="relative my-4 flex h-44 items-center justify-center rounded-xl border border-slate-200/60 bg-slate-900/95 p-4 dark:border-[#00E5FF]/20">
                <svg viewBox="0 0 360 150" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="pulseLine" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00E5FF" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  <path d="M20 75 H340 M180 15 V135" stroke="rgba(0,229,255,0.12)" strokeDasharray="4 4" />
                  {/* Connecting network arcs */}
                  <path d="M75 75 Q180 20 285 75" fill="none" stroke="url(#pulseLine)" strokeWidth="2" opacity="0.8" />
                  <path d="M75 75 Q180 130 285 75" fill="none" stroke="url(#pulseLine)" strokeWidth="1.5" opacity="0.45" />
                  {/* NMIET Node */}
                  <circle cx="75" cy="75" r="22" fill="rgba(0,229,255,0.14)" stroke="#00E5FF" strokeWidth="1.5" />
                  <circle cx="75" cy="75" r="6" fill="#00E5FF" />
                  <text x="75" y="114" textAnchor="middle" fill="#00E5FF" fontSize="11" fontWeight="700">
                    NMIET
                  </text>
                  {/* Shared Hub */}
                  <circle cx="180" cy="46" r="14" fill="rgba(16,185,129,0.16)" stroke="#10B981" strokeWidth="1.5" />
                  <circle cx="180" cy="46" r="4" fill="#10B981" />
                  <text x="180" y="24" textAnchor="middle" fill="#94A3B8" fontSize="9">
                    SHARED HUB
                  </text>
                  {/* NCER Node */}
                  <circle cx="285" cy="75" r="22" fill="rgba(139,92,246,0.16)" stroke="#8B5CF6" strokeWidth="1.5" />
                  <circle cx="285" cy="75" r="6" fill="#8B5CF6" />
                  <text x="285" y="114" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="700">
                    NCER
                  </text>
                </svg>
              </div>

              {/* Live Stats Mini Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatPill label="Total Tickets" value={stats.total} accent="text-[#00E5FF]" />
                <StatPill label="Open Queue" value={stats.pending} accent="text-amber-400" />
                <StatPill label="Critical" value={stats.critical} accent="text-red-400" />
                <StatPill label="Resolved" value={stats.resolved} accent="text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NMIET & NCER Institution Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {(['NMIET', 'NCER'] as const).map((code) => {
            const info = INSTITUTION_DETAILS[code];
            const count = tickets.filter((t) => t.institution === code).length;
            const openCount = tickets.filter((t) => t.institution === code && t.status !== 'Resolved').length;
            const isSelected = selectedCampus === code;

            return (
              <div
                key={code}
                className={`glass-card-hover p-6 ${
                  isSelected ? 'ring-1 ring-[#00E5FF]/50 dark:ring-[#00E5FF]/40' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <InstitutionBadge institution={code} />
                    <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {info.fullName}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                      {info.address}
                    </p>
                  </div>
                  <Building2 className="h-8 w-8 flex-none text-slate-400 dark:text-slate-500" aria-hidden="true" />
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-4 text-xs dark:border-slate-700/60">
                  <div className="flex gap-4">
                    <span className="text-slate-600 dark:text-slate-300">
                      <strong className="font-mono text-sm text-slate-900 dark:text-white">{count}</strong> Total
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      <strong className="font-mono text-sm text-amber-500">{openCount}</strong> Active
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCampus(code);
                      onNavigate('student');
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-cyan-600 hover:underline dark:text-[#00E5FF]"
                  >
                    Report for {code}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Activity Feed + Announcements + Quick Actions */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Recent Campus Activity */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Activity className="h-5 w-5 text-[#00E5FF]" aria-hidden="true" />
              Live Campus Activity Feed
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="text-xs font-semibold text-cyan-600 hover:underline dark:text-[#00E5FF]"
            >
              View all tickets
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-200/70 dark:divide-slate-800">
            {recentActivity.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickTrack(t.id)}
                      className="font-mono text-xs font-bold text-cyan-700 hover:underline dark:text-[#00E5FF]"
                    >
                      {t.id}
                    </button>
                    <InstitutionBadge institution={t.institution} />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {t.category} • {t.building}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{t.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge level={t.priorityLevel} score={t.priority} />
                  <StatusBadge status={t.status} />
                  <span className="font-mono text-[11px] text-slate-400">{formatRelativeTime(t.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements & Quick Action Panel */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Megaphone className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
              Campus Announcements
            </h2>
            <div className="mt-4 space-y-3">
              {announcements.slice(0, 3).map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#070B18]/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <InstitutionBadge institution={ann.institution} />
                    <span className="font-mono text-[10px] text-slate-400">{formatRelativeTime(ann.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">{ann.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">{ann.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick Actions
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('student')}
                className="btn-ghost-cyber justify-start px-3 py-2 text-xs"
              >
                <Flame className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Log Hazard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="btn-ghost-cyber justify-start px-3 py-2 text-xs"
              >
                <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" aria-hidden="true" />
                Campus Map
              </button>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="btn-ghost-cyber justify-start px-3 py-2 text-xs"
              >
                <Clock className="h-3.5 w-3.5 text-[#8B5CF6]" aria-hidden="true" />
                Check Status
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="btn-ghost-cyber justify-start px-3 py-2 text-xs"
              >
                <Shield className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Admin Ops
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Engineered for Smart Campus Operations
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Transparent rule-based prioritization, OpenStreetMap campus navigation, and real-time analytics.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Cpu,
              title: 'Transparent Priority Engine',
              desc: 'Every report is scored 0–100 on severity, safety risk, people affected, category, urgency, and recurrence.',
            },
            {
              icon: MapPin,
              title: 'Interactive Campus Map',
              desc: 'Leaflet + OpenStreetMap view of NMIET & NCER in Vishnupuri with facility markers, issue overlays & navigation.',
            },
            {
              icon: CheckCircle2,
              title: 'End-to-End Ticket Tracking',
              desc: 'Unique IDs (CP-NM / CP-NC) with Received → In Progress → Resolved timeline and department notes.',
            },
            {
              icon: Sparkles,
              title: 'Admin Control Center',
              desc: 'NMIET vs NCER comparisons, Recharts analytics, resolution time metrics, and configurable map nodes.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card-hover p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00E5FF]/20 to-[#8B5CF6]/20 text-[#00E5FF]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatPill({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/60 p-2.5 text-center dark:border-slate-700/60 dark:bg-[#070B18]/70">
      <p className={`font-mono text-xl font-bold ${accent}`}>{value}</p>
      <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
