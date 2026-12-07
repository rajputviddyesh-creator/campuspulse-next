import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Home,
  LayoutDashboard,
  MapPin,
  Moon,
  Search,
  Shield,
  Sun,
  Ticket as TicketIcon,
  User,
  X,
} from 'lucide-react';
import type {
  AppNotification,
  AppView,
  CampusAnnouncement,
  CampusLocation,
  Institution,
  IssueReportInput,
  Ticket,
  TicketStatus,
  UserProfile,
} from './types';
import { DEFAULT_CAMPUS_LOCATIONS } from './lib/campusData';
import { buildDemoTickets, DEFAULT_ANNOUNCEMENTS, DEFAULT_NOTIFICATIONS } from './lib/demoData';
import { calculatePriority } from './lib/priority';
import { computeStats, formatRelativeTime } from './lib/reportUtils';
import {
  clearTickets,
  loadAnnouncements,
  loadLocations,
  loadNotifications,
  loadProfile,
  loadTheme,
  loadTickets,
  saveAnnouncements,
  saveLocations,
  saveNotifications,
  saveProfile,
  saveTheme,
  saveTickets,
} from './lib/storage';
import { generateTicketId } from './lib/ticketId';
import { CampusPulseLogo } from './components/Shared';
import { HomeView } from './components/HomeView';
import { StudentDashboard } from './components/StudentDashboard';
import { CampusMap } from './components/CampusMap';
import { TicketTracking } from './components/TicketTracking';
import { AdminDashboard } from './components/AdminDashboard';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'student', label: 'Student Portal', icon: LayoutDashboard },
  { id: 'map', label: 'Campus Map', icon: MapPin },
  { id: 'track', label: 'Track Ticket', icon: TicketIcon },
  { id: 'admin', label: 'Admin Center', icon: Shield },
];

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [selectedCampus, setSelectedCampus] = useState<Institution>('NMIET');
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const stored = loadTickets();
    return stored.length > 0 ? stored : buildDemoTickets();
  });
  const [locations, setLocations] = useState<CampusLocation[]>(() =>
    loadLocations(DEFAULT_CAMPUS_LOCATIONS),
  );
  const [announcements, setAnnouncements] = useState<CampusAnnouncement[]>(() =>
    loadAnnouncements(DEFAULT_ANNOUNCEMENTS),
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications(DEFAULT_NOTIFICATIONS),
  );
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());

  // Cross-view helpers
  const [trackingQuery, setTrackingQuery] = useState('');
  const [mapPickerMode, setMapPickerMode] = useState(false);
  const [preselectedLocId, setPreselectedLocId] = useState<string | null>(null);

  // Header popovers
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => saveTickets(tickets), [tickets]);
  useEffect(() => saveLocations(locations), [locations]);
  useEffect(() => saveAnnouncements(announcements), [announcements]);
  useEffect(() => saveNotifications(notifications), [notifications]);
  useEffect(() => saveProfile(profile), [profile]);

  const stats = useMemo(() => computeStats(tickets), [tickets]);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const navigate = useCallback((next: AppView) => {
    setView(next);
    if (next !== 'map') setMapPickerMode(false);
    setShowNotifs(false);
    setShowProfile(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmitReport = useCallback(
    (report: IssueReportInput): Ticket => {
      const id = generateTicketId(report.institution, tickets);
      const priority = calculatePriority(report, tickets);
      const now = new Date().toISOString();
      const created: Ticket = {
        ...report,
        id,
        createdAt: now,
        updatedAt: now,
        status: 'Received',
        priority: priority.score,
        priorityLevel: priority.level,
        priorityFactors: priority.factors,
        department: priority.department,
        priorityExplanation: priority.explanation,
        statusHistory: [
          {
            status: 'Received',
            timestamp: now,
            note: `Logged & scored ${priority.score}/100 (${priority.level})`,
          },
        ],
        isDemo: false,
      };
      setTickets((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `New ${priority.level} Ticket (${id})`,
          message: `${report.institution} — ${report.category} at ${report.building} routed to ${priority.department}.`,
          timestamp: now,
          read: false,
          ticketId: id,
          type: 'ticket',
        },
        ...prev,
      ]);
      return created;
    },
    [tickets],
  );

  const handleUpdateTicket = useCallback(
    (
      id: string,
      updates: { status?: TicketStatus; department?: string; resolutionNotes?: string },
    ) => {
      const now = new Date().toISOString();
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const nextStatus = updates.status ?? t.status;
          const statusChanged = updates.status && updates.status !== t.status;
          const nextHistory = statusChanged
            ? [
                ...t.statusHistory,
                {
                  status: nextStatus,
                  timestamp: now,
                  note: updates.resolutionNotes || `Status updated to ${nextStatus}`,
                  updatedBy: 'Admin Control Center',
                },
              ]
            : t.statusHistory;

          return {
            ...t,
            status: nextStatus,
            department: updates.department ?? t.department,
            resolutionNotes: updates.resolutionNotes ?? t.resolutionNotes,
            updatedAt: now,
            resolvedAt: nextStatus === 'Resolved' ? (t.resolvedAt ?? now) : undefined,
            statusHistory: nextHistory,
          };
        }),
      );
    },
    [],
  );

  const handleResetDemo = useCallback(() => {
    clearTickets();
    setTickets(buildDemoTickets());
    setLocations(DEFAULT_CAMPUS_LOCATIONS);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS);
  }, []);

  const handleQuickTrack = useCallback(
    (ticketId: string) => {
      setTrackingQuery(ticketId);
      navigate('track');
    },
    [navigate],
  );

  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return tickets
      .filter((t) => `${t.id} ${t.institution} ${t.category} ${t.building}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [globalSearch, tickets]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-[#060913] dark:text-slate-100">
      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#060913]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('home')} aria-label="CampusPulse Home">
            <CampusPulseLogo size="sm" />
          </button>

          {/* Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.03]">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = view === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => navigate(id)}
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm dark:bg-white/[0.1] dark:text-white dark:shadow-none'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 ${active ? 'text-indigo-500 dark:text-cyan-400' : ''}`} aria-hidden="true" />
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Utilities: Global Search, Notifications, Theme, Profile */}
          <div className="relative flex items-center gap-2">
            <div className="relative hidden lg:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Global ticket search..."
                className="input-cyber w-44 py-1.5 pl-8 text-xs focus:w-56"
              />
              {globalResults.length > 0 && (
                <div className="glass-card absolute right-0 top-10 z-50 w-72 p-2">
                  {globalResults.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setGlobalSearch('');
                        handleQuickTrack(t.id);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[#00E5FF]/10"
                    >
                      <span className="font-mono font-bold text-[#00E5FF]">{t.id}</span>
                      <span className="truncate pl-2 text-slate-500 dark:text-slate-300">{t.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => {
                setShowNotifs((v) => !v);
                setShowProfile(false);
              }}
              aria-label="Notification center"
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-[#00E5FF]/50 dark:border-slate-700/80 dark:text-slate-300"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#00E5FF] text-[10px] font-bold text-[#070B18]">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle dark or light mode"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-[#00E5FF]/50 dark:border-slate-700/80 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Profile Button */}
            <button
              type="button"
              onClick={() => {
                setShowProfile((v) => !v);
                setShowNotifs(false);
              }}
              aria-label="User profile"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#8B5CF6]/50 dark:border-slate-700/80 dark:text-slate-200"
            >
              <User className="h-4 w-4 text-[#8B5CF6]" />
              <span className="hidden sm:inline">{profile.name.split(' ')[0]}</span>
            </button>

            {/* Notification Popover */}
            {showNotifs && (
              <div className="glass-card absolute right-0 top-12 z-50 w-80 p-4">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-slate-800">
                  <span className="text-xs font-bold">Notification Center (Local)</span>
                  <button
                    type="button"
                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                    className="text-[11px] font-semibold text-[#00E5FF] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg p-2.5 text-xs ${
                        n.read ? 'opacity-65' : 'bg-[#00E5FF]/10 border border-[#00E5FF]/20'
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="font-bold">{n.title}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {formatRelativeTime(n.timestamp)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Profile Popover */}
            {showProfile && (
              <div className="glass-card absolute right-0 top-12 z-50 w-72 space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Campus Profile (Demo)</span>
                  <button type="button" onClick={() => setShowProfile(false)} aria-label="Close profile">
                    <X className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="input-cyber text-xs"
                  placeholder="Display Name"
                />
                <select
                  value={profile.institution}
                  onChange={(e) => {
                    const inst = e.target.value as Institution;
                    setProfile({ ...profile, institution: inst });
                    setSelectedCampus(inst);
                  }}
                  className="input-cyber text-xs"
                >
                  <option value="NMIET">NMIET</option>
                  <option value="NCER">NCER</option>
                </select>
                <p className="text-[10px] text-slate-400">
                  Prototype profile stored locally in your browser. No passwords or real authentication are used.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        <nav aria-label="Mobile navigation" className="flex border-t border-slate-200/60 px-2 py-1.5 dark:border-slate-800 md:hidden">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] font-semibold ${
                  active ? 'text-[#00E5FF]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label.split(' ')[0]}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content with smooth page transition */}
      <main key={view} className="animate-page-enter flex-1">
        {view === 'home' && (
          <HomeView
            selectedCampus={selectedCampus}
            onSelectCampus={setSelectedCampus}
            onNavigate={navigate}
            stats={stats}
            tickets={tickets}
            announcements={announcements}
            onQuickTrack={handleQuickTrack}
          />
        )}

        {view === 'student' && (
          <StudentDashboard
            selectedCampus={selectedCampus}
            locations={locations}
            tickets={tickets}
            preselectedLocationId={preselectedLocId}
            onClearPreselectedLocation={() => setPreselectedLocId(null)}
            onOpenMapPicker={() => {
              setMapPickerMode(true);
              navigate('map');
            }}
            onSubmit={handleSubmitReport}
            onTrackTicket={handleQuickTrack}
          />
        )}

        {view === 'map' && (
          <CampusMap
            locations={locations}
            tickets={tickets}
            pickerMode={mapPickerMode}
            theme={theme}
            onSelectForReport={(loc) => {
              setPreselectedLocId(loc.id);
              if (loc.institution !== 'Shared') setSelectedCampus(loc.institution);
              setMapPickerMode(false);
              navigate('student');
            }}
            onTrackTicket={handleQuickTrack}
          />
        )}

        {view === 'track' && <TicketTracking tickets={tickets} initialQuery={trackingQuery} />}

        {view === 'admin' && (
          <AdminDashboard
            tickets={tickets}
            locations={locations}
            announcements={announcements}
            onUpdateTicket={handleUpdateTicket}
            onUpdateLocation={(updated) =>
              setLocations((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
            }
            onAddLocation={(created) => setLocations((prev) => [...prev, created])}
            onAddAnnouncement={(ann) =>
              setAnnouncements((prev) => [
                { ...ann, id: `ann-${Date.now()}`, createdAt: new Date().toISOString() },
                ...prev,
              ])
            }
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/70 bg-white/60 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#070B18]/90 dark:text-slate-400">
        <p>
          <strong className="text-slate-800 dark:text-white">CAMPUSPULSE</strong> — The Future of Campus Management •
          NMIET &amp; NCER, Vishnupuri, Talegaon Dabhade, Pune 410507
        </p>
        <p className="mt-1 text-[11px] opacity-80">
          Prototype demonstration mode: data persists locally in browser LocalStorage. Priority Engine uses a
          transparent rule-based 0–100 algorithm.
        </p>
      </footer>
    </div>
  );
}
