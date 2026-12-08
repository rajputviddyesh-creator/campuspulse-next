import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  Hourglass,
  Inbox,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  Search,
  Shield,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FACILITY_TYPES, INSTITUTIONS, ISSUE_CATEGORIES, TICKET_STATUSES } from '../types';
import type {
  CampusAnnouncement,
  CampusLocation,
  FacilityType,
  Institution,
  IssueCategory,
  PriorityLevel,
  Ticket,
  TicketStatus,
} from '../types';
import {
  compareInstitutions,
  computeStats,
  countByCategory,
  countByPriority,
  departmentPerformance,
  formatDateTime,
  sortByPriorityDesc,
} from '../lib/reportUtils';
import { DEPARTMENT_BY_CATEGORY } from '../lib/priority';
import { InstitutionBadge, PriorityBadge, StatusBadge, StatusTimeline } from './Shared';

interface AdminDashboardProps {
  tickets: Ticket[];
  locations: CampusLocation[];
  announcements: CampusAnnouncement[];
  onUpdateTicket: (
    id: string,
    updates: { status?: TicketStatus; department?: string; resolutionNotes?: string },
  ) => void;
  onUpdateLocation: (loc: CampusLocation) => void;
  onAddLocation: (loc: CampusLocation) => void;
  onAddAnnouncement: (ann: Omit<CampusAnnouncement, 'id' | 'createdAt'>) => void;
  onResetDemo: () => void;
}

const ALL_DEPARTMENTS = Array.from(new Set(Object.values(DEPARTMENT_BY_CATEGORY)));

export function AdminDashboard({
  tickets,
  locations,
  announcements,
  onUpdateTicket,
  onUpdateLocation,
  onAddLocation,
  onAddAnnouncement,
  onResetDemo,
}: AdminDashboardProps) {
  const [adminTab, setAdminTab] = useState<'queue' | 'analytics' | 'locations' | 'announcements'>('queue');
  const [search, setSearch] = useState('');
  const [instFilter, setInstFilter] = useState<Institution | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  // Location creator state
  const [newLoc, setNewLoc] = useState({
    name: '',
    institution: 'NMIET' as Institution | 'Shared',
    facilityType: 'Academic' as FacilityType,
    lat: '18.73030',
    lng: '73.66485',
    buildingCode: '',
    floorInfo: '',
    description: '',
  });

  // Announcement creator state
  const [newAnn, setNewAnn] = useState({
    title: '',
    message: '',
    institution: 'All' as Institution | 'All',
    severity: 'info' as CampusAnnouncement['severity'],
  });

  const stats = useMemo(() => computeStats(tickets), [tickets]);
  const categoryData = useMemo(() => countByCategory(tickets), [tickets]);
  const priorityData = useMemo(() => countByPriority(tickets), [tickets]);
  const instComparison = useMemo(() => compareInstitutions(tickets), [tickets]);
  const deptPerf = useMemo(() => departmentPerformance(tickets), [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tickets.filter((t) => {
      if (instFilter !== 'All' && t.institution !== instFilter) return false;
      if (priorityFilter !== 'All' && t.priorityLevel !== priorityFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (q && !`${t.id} ${t.building} ${t.roomNumber} ${t.description} ${t.reporterName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return sortByPriorityDesc(list);
  }, [tickets, search, instFilter, priorityFilter, categoryFilter, statusFilter]);

  function handleCreateLocation(e: React.FormEvent) {
    e.preventDefault();
    if (!newLoc.name.trim()) return;
    onAddLocation({
      id: `custom-${Date.now()}`,
      name: newLoc.name.trim(),
      institution: newLoc.institution,
      facilityType: newLoc.facilityType,
      lat: Number.isFinite(Number.parseFloat(newLoc.lat)) ? Number.parseFloat(newLoc.lat) : 18.73030,
      lng: Number.isFinite(Number.parseFloat(newLoc.lng)) ? Number.parseFloat(newLoc.lng) : 73.66485,
      buildingCode: newLoc.buildingCode.trim() || 'NODE-NEW',
      floorInfo: newLoc.floorInfo.trim() || 'Campus Facility',
      description: newLoc.description.trim() || 'Administrator-configured campus node.',
      verified: false,
      isCustom: true,
    });
    setNewLoc({ ...newLoc, name: '', buildingCode: '', floorInfo: '', description: '' });
  }

  function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!newAnn.title.trim() || !newAnn.message.trim()) return;
    onAddAnnouncement(newAnn);
    setNewAnn({ title: '', message: '', institution: 'All', severity: 'info' });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Demo Banner */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
            NMIET &amp; NCER Command Center
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage prioritized campus complaints, analyze NMIET vs NCER metrics, and configure map locations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
            <Shield className="h-3.5 w-3.5" />
            Demonstration Mode (LocalStorage)
          </span>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-ghost-cyber px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-ghost-cyber px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard icon={Inbox} label="Total Complaints" value={stats.total} accent="text-[#00E5FF]" />
        <KpiCard icon={Hourglass} label="Pending Queue" value={stats.pending} accent="text-amber-400" />
        <KpiCard icon={AlertOctagon} label="Open Critical" value={stats.critical} accent="text-red-400" />
        <KpiCard icon={CheckCircle2} label="Resolved" value={stats.resolved} accent="text-emerald-400" />
        <KpiCard
          icon={Clock}
          label="Avg Resolution"
          value={`${stats.avgResolutionHours}h`}
          accent="text-[#8B5CF6]"
        />
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
        {[
          { id: 'queue', label: 'Complaint Queue', icon: Inbox },
          { id: 'analytics', label: 'Analytics & NMIET vs NCER', icon: BarChart3 },
          { id: 'locations', label: 'Campus Locations', icon: MapPin },
          { id: 'announcements', label: 'Announcements', icon: Megaphone },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setAdminTab(id as typeof adminTab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              adminTab === id
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] text-[#070B18]'
                : 'border border-slate-200 bg-white/60 text-slate-700 hover:border-[#00E5FF]/50 dark:border-slate-800 dark:bg-[#101B35]/60 dark:text-slate-300'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: COMPLAINT QUEUE */}
      {adminTab === 'queue' && (
        <section className="space-y-4">
          <div className="glass-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, building, reporter..."
                className="input-cyber pl-9 text-xs"
              />
            </div>
            <select
              aria-label="Filter by institution"
              value={instFilter}
              onChange={(e) => setInstFilter(e.target.value as Institution | 'All')}
              className="input-cyber text-xs"
            >
              <option value="All">All Campuses (NMIET &amp; NCER)</option>
              {INSTITUTIONS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | 'All')}
              className="input-cyber text-xs"
            >
              <option value="All">All Priorities</option>
              {(['Critical', 'High', 'Medium', 'Low'] as const).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TicketStatus | 'All')}
                className="input-cyber text-xs"
              >
                <option value="All">All Statuses</option>
                {TICKET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'All')}
                className="input-cyber text-xs"
              >
                <option value="All">All Categories</option>
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredTickets.map((t) => {
              const isOpen = expandedId === t.id;
              const noteDraft = noteDrafts[t.id] ?? t.resolutionNotes ?? '';
              return (
                <div key={t.id} className="glass-card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : t.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <ChevronDown
                        className={`h-4 w-4 flex-none text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#00E5FF]">{t.id}</span>
                          <InstitutionBadge institution={t.institution} />
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {t.category} • {t.building} ({t.roomNumber})
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{t.description}</p>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge level={t.priorityLevel} score={t.priority} />
                      <StatusBadge status={t.status} />
                      <select
                        aria-label={`Change status for ${t.id}`}
                        value={t.status}
                        onChange={(e) =>
                          onUpdateTicket(t.id, {
                            status: e.target.value as TicketStatus,
                            resolutionNotes: noteDrafts[t.id],
                          })
                        }
                        className="input-cyber w-auto py-1 text-xs"
                      >
                        {TICKET_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="grid gap-6 border-t border-slate-200/70 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-[#070B18]/50 md:grid-cols-[1.2fr_0.8fr]">
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-bold uppercase text-slate-400">Priority Engine Reasoning</p>
                          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{t.priorityExplanation}</p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500">Assigned Department</label>
                            <select
                              value={t.department}
                              onChange={(e) => onUpdateTicket(t.id, { department: e.target.value })}
                              className="input-cyber mt-1 text-xs"
                            >
                              {ALL_DEPARTMENTS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-500">Reporter &amp; Timestamp</p>
                            <p className="mt-2 text-xs text-slate-700 dark:text-slate-200">
                              {t.reporterName} • {formatDateTime(t.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500">Resolution / Action Notes</label>
                          <div className="mt-1 flex gap-2">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                              placeholder="Add technician dispatch or resolution note..."
                              className="input-cyber text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => onUpdateTicket(t.id, { resolutionNotes: noteDraft })}
                              className="btn-cyber px-3 py-1.5 text-xs"
                            >
                              Save Note
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="mb-3 text-xs font-bold uppercase text-slate-400">History Timeline</p>
                        <StatusTimeline
                          status={t.status}
                          createdAt={t.createdAt}
                          updatedAt={t.updatedAt}
                          history={t.statusHistory}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: ANALYTICS & NMIET VS NCER */}
      {adminTab === 'analytics' && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              NMIET vs NCER Comparison
            </h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={instComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="metric" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070B18',
                      borderColor: 'rgba(0,229,255,0.3)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="NMIET" fill="#00E5FF" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="NCER" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Priority Distribution
            </h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070B18',
                      borderColor: 'rgba(0,229,255,0.3)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Category-Wise Breakdown
            </h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={95} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070B18',
                      borderColor: 'rgba(0,229,255,0.3)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" fill="#00E5FF" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Department Performance Analytics
            </h2>
            <div className="mt-4 space-y-3">
              {deptPerf.map((d) => (
                <div key={d.department} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{d.department}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {d.resolved}/{d.total} resolved ({d.rate}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6]"
                      style={{ width: `${d.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: CAMPUS LOCATIONS MANAGER */}
      {adminTab === 'locations' && (
        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="glass-card space-y-3 p-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Configured Campus Nodes ({locations.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust coordinates or verify internal campus buildings for NMIET &amp; NCER. Changes update the
              Interactive Map immediately.
            </p>
            <div className="space-y-3">
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3 dark:border-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{loc.name}</span>
                      <InstitutionBadge institution={loc.institution} />
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {loc.buildingCode} • {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateLocation({ ...loc, verified: !loc.verified })}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      loc.verified
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                    }`}
                  >
                    {loc.verified ? 'Verified' : 'Mark Verified'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleCreateLocation} className="glass-card h-fit space-y-3 p-5">
            <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Plus className="h-4 w-4 text-[#00E5FF]" /> Add Campus Facility Node
            </h3>
            <input
              type="text"
              placeholder="Facility Name (e.g., NMIET Seminar Hall)"
              value={newLoc.name}
              onChange={(e) => setNewLoc({ ...newLoc, name: e.target.value })}
              className="input-cyber text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newLoc.institution}
                onChange={(e) => setNewLoc({ ...newLoc, institution: e.target.value as Institution | 'Shared' })}
                className="input-cyber text-xs"
              >
                <option value="NMIET">NMIET</option>
                <option value="NCER">NCER</option>
                <option value="Shared">Shared</option>
              </select>
              <select
                value={newLoc.facilityType}
                onChange={(e) => setNewLoc({ ...newLoc, facilityType: e.target.value as FacilityType })}
                className="input-cyber text-xs"
              >
                {FACILITY_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Latitude"
                value={newLoc.lat}
                onChange={(e) => setNewLoc({ ...newLoc, lat: e.target.value })}
                className="input-cyber font-mono text-xs"
              />
              <input
                type="text"
                placeholder="Longitude"
                value={newLoc.lng}
                onChange={(e) => setNewLoc({ ...newLoc, lng: e.target.value })}
                className="input-cyber font-mono text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Building Code (e.g., NMIET-C)"
              value={newLoc.buildingCode}
              onChange={(e) => setNewLoc({ ...newLoc, buildingCode: e.target.value })}
              className="input-cyber text-xs"
            />
            <button type="submit" className="btn-cyber w-full py-2 text-xs">
              Add to Campus Map
            </button>
          </form>
        </section>
      )}

      {/* TAB 4: ANNOUNCEMENTS */}
      {adminTab === 'announcements' && (
        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="glass-card space-y-3 p-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Active Campus Announcements
            </h2>
            {announcements.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-slate-200/70 p-4 dark:border-slate-800 dark:bg-[#070B18]/50"
              >
                <div className="flex items-center justify-between">
                  <InstitutionBadge institution={a.institution} />
                  <span className="font-mono text-[11px] text-slate-400">{formatDateTime(a.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{a.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.message}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateAnnouncement} className="glass-card h-fit space-y-3 p-5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Broadcast Announcement</h3>
            <input
              type="text"
              placeholder="Announcement Title"
              value={newAnn.title}
              onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
              className="input-cyber text-xs"
            />
            <select
              value={newAnn.institution}
              onChange={(e) => setNewAnn({ ...newAnn, institution: e.target.value as Institution | 'All' })}
              className="input-cyber text-xs"
            >
              <option value="All">Both NMIET &amp; NCER</option>
              <option value="NMIET">NMIET Only</option>
              <option value="NCER">NCER Only</option>
            </select>
            <textarea
              rows={3}
              placeholder="Announcement details..."
              value={newAnn.message}
              onChange={(e) => setNewAnn({ ...newAnn, message: e.target.value })}
              className="input-cyber text-xs"
            />
            <button type="submit" className="btn-cyber w-full py-2 text-xs">
              Publish Notice
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Inbox;
  label: string;
  value: number | string;
  accent: string;
}) {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <Icon className={`h-4 w-4 ${accent}`} aria-hidden="true" />
      </div>
      <p className={`mt-2 font-mono text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
