import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardPlus,
  Home,
  Lightbulb,
  MapPin,
  Megaphone,
  Package,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Ticket,
  X,
} from 'lucide-react';
import type {
  AppNotification,
  AppView,
  CampusAnnouncement,
  CampusLocation,
  CampusSuggestion,
  Institution,
  IssueReportInput,
  Ticket as CampusTicket,
  TicketStatus,
  LostFoundItem,
} from './types';
import { DEFAULT_CAMPUS_LOCATIONS } from './lib/campusData';
import { buildDemoTickets, DEFAULT_ANNOUNCEMENTS, DEFAULT_NOTIFICATIONS } from './lib/demoData';
import { DEMO_CAMPUS_EVENTS, DEMO_LOST_FOUND } from './lib/campusLifeData';
import { calculatePriority } from './lib/priority';
import { computeStats, formatRelativeTime } from './lib/reportUtils';
import {
  clearTickets,
  loadAnnouncements,
  loadLocations,
  loadNotifications,
  loadLostFoundItems,
  loadSuggestions,
  loadFavouriteLocations,
  loadTheme,
  loadTickets,
  saveAnnouncements,
  saveLocations,
  saveNotifications,
  saveLostFoundItems,
  saveSuggestions,
  saveFavouriteLocations,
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
import { CampusLife } from './components/CampusLife';
import type { CampusLifeTab } from './components/CampusLife';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: LucideIcon; group: 'main' | 'life' | 'manage' }> = [
  { id: 'home', label: 'Overview', icon: Home, group: 'main' },
  { id: 'map', label: 'Campus map', icon: MapPin, group: 'main' },
  { id: 'student', label: 'Report an issue', icon: ClipboardPlus, group: 'main' },
  { id: 'track', label: 'Track a report', icon: Ticket, group: 'main' },
  { id: 'campus-life', label: 'Campus life', icon: Megaphone, group: 'main' },
  { id: 'notices', label: 'Notice board', icon: Megaphone, group: 'life' },
  { id: 'events', label: 'Events', icon: CalendarDays, group: 'life' },
  { id: 'lost-found', label: 'Lost & found', icon: Package, group: 'life' },
  { id: 'facilities', label: 'Facilities', icon: MapPin, group: 'life' },
  { id: 'suggestions', label: 'Suggestion box', icon: Lightbulb, group: 'life' },
  { id: 'admin', label: 'Admin centre', icon: ShieldCheck, group: 'manage' },
];

const PAGE_TITLES: Record<AppView, string> = {
  home: 'Overview',
  student: 'Report an issue',
  map: 'Campus map',
  track: 'Track a report',
  'campus-life': 'Campus life',
  notices: 'Notice board',
  events: 'Events',
  'lost-found': 'Lost & found',
  facilities: 'Facilities',
  suggestions: 'Suggestion box',
  admin: 'Admin centre',
};

const CAMPUS_LIFE_VIEW_BY_TAB: Record<CampusLifeTab, AppView> = {
  updates: 'notices',
  events: 'events',
  'lost-found': 'lost-found',
  directory: 'facilities',
  suggestions: 'suggestions',
};

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [selectedCampus, setSelectedCampus] = useState<Institution>('NMIET');
  const [tickets, setTickets] = useState<CampusTicket[]>(() => {
    const stored = loadTickets();
    return stored.length > 0 ? stored : buildDemoTickets();
  });
  const [locations, setLocations] = useState<CampusLocation[]>(() => loadLocations(DEFAULT_CAMPUS_LOCATIONS));
  const [announcements, setAnnouncements] = useState<CampusAnnouncement[]>(() =>
    loadAnnouncements(DEFAULT_ANNOUNCEMENTS),
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications(DEFAULT_NOTIFICATIONS),
  );
  const [lostFoundItems, setLostFoundItems] = useState<LostFoundItem[]>(() => loadLostFoundItems(DEMO_LOST_FOUND));
  const [suggestions, setSuggestions] = useState<CampusSuggestion[]>(() => loadSuggestions());
  const [favouriteLocationIds, setFavouriteLocationIds] = useState<string[]>(() => loadFavouriteLocations());
  const [mapFocusLocationId, setMapFocusLocationId] = useState<string | null>(null);
  const [campusLifeInitialTab, setCampusLifeInitialTab] = useState<'updates' | 'events' | 'lost-found' | 'directory'| 'suggestions'>('updates');

  const [trackingQuery, setTrackingQuery] = useState('');
  const [mapPickerMode, setMapPickerMode] = useState(false);
  const [preselectedLocId, setPreselectedLocId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => saveTickets(tickets), [tickets]);
  useEffect(() => saveLocations(locations), [locations]);
  useEffect(() => saveAnnouncements(announcements), [announcements]);
  useEffect(() => saveNotifications(notifications), [notifications]);
  useEffect(() => saveLostFoundItems(lostFoundItems), [lostFoundItems]);
  useEffect(() => saveSuggestions(suggestions), [suggestions]);
  useEffect(() => saveFavouriteLocations(favouriteLocationIds), [favouriteLocationIds]);

  const stats = useMemo(() => computeStats(tickets), [tickets]);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const navigate = useCallback((next: AppView) => {
    setView(next);
    if (next !== 'map') setMapPickerMode(false);
    setShowNotifs(false);
    setGlobalSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmitReport = useCallback(
    (report: IssueReportInput): CampusTicket => {
      const id = generateTicketId(report.institution, tickets);
      const priority = calculatePriority(report, tickets);
      const now = new Date().toISOString();
      const created: CampusTicket = {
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
    (id: string, updates: { status?: TicketStatus; department?: string; resolutionNotes?: string }) => {
      const now = new Date().toISOString();
      setTickets((prev) =>
        prev.map((ticket) => {
          if (ticket.id !== id) return ticket;
          const nextStatus = updates.status ?? ticket.status;
          const statusChanged = updates.status && updates.status !== ticket.status;
          const nextHistory = statusChanged
            ? [
                ...ticket.statusHistory,
                {
                  status: nextStatus,
                  timestamp: now,
                  note: updates.resolutionNotes || `Status updated to ${nextStatus}`,
                  updatedBy: 'Admin Control Center',
                },
              ]
            : ticket.statusHistory;

          return {
            ...ticket,
            status: nextStatus,
            department: updates.department ?? ticket.department,
            resolutionNotes: updates.resolutionNotes ?? ticket.resolutionNotes,
            updatedAt: now,
            resolvedAt: nextStatus === 'Resolved' ? (ticket.resolvedAt ?? now) : undefined,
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
    setLostFoundItems(DEMO_LOST_FOUND);
    setSuggestions([]);
    setFavouriteLocationIds([]);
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
    const results: Array<{ id: string; type: 'ticket' | 'location' | 'notice' | 'event' | 'lost-found'; title: string; subtitle: string }> = [];
    tickets.filter((ticket) => `${ticket.id} ${ticket.institution} ${ticket.category} ${ticket.building} ${ticket.roomNumber}`.toLowerCase().includes(q))
      .slice(0, 3).forEach((ticket) => results.push({ id: ticket.id, type: 'ticket', title: ticket.id, subtitle: `${ticket.category} · ${ticket.building}` }));
    locations.filter((location) => `${location.name} ${location.buildingCode} ${location.facilityType} ${location.floorInfo} ${location.description} ${location.institution}`.toLowerCase().includes(q))
      .slice(0, 4).forEach((location) => results.push({ id: location.id, type: 'location', title: location.name, subtitle: `${location.facilityType} · ${location.institution}` }));
    announcements.filter((notice) => `${notice.title} ${notice.message} ${notice.institution}`.toLowerCase().includes(q))
      .slice(0, 2).forEach((notice) => results.push({ id: notice.id, type: 'notice', title: notice.title, subtitle: `${notice.institution} · Campus notice` }));
    DEMO_CAMPUS_EVENTS.filter((event) => `${event.title} ${event.description} ${event.venue} ${event.category}`.toLowerCase().includes(q))
      .slice(0, 2).forEach((event) => results.push({ id: event.id, type: 'event', title: event.title, subtitle: `${event.category} · Campus event` }));
    lostFoundItems.filter((item) => `${item.itemName} ${item.description} ${item.location}`.toLowerCase().includes(q))
      .slice(0, 2).forEach((item) => results.push({ id: item.id, type: 'lost-found', title: item.itemName, subtitle: `${item.kind} item · Lost & found` }));
    return results.slice(0, 8);
  }, [globalSearch, tickets, locations, announcements, lostFoundItems]);

  const handleOpenMapLocation = useCallback((location: CampusLocation) => {
    setMapFocusLocationId(location.id);
    navigate('map');
  }, [navigate]);

  const handleToggleFavourite = useCallback((id: string) => {
    setFavouriteLocationIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }, []);

  const handleUpdateLostFoundItem = useCallback((id: string, status: LostFoundItem['status']) => {
    setLostFoundItems((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
  }, []);

  const handleAddSuggestion = useCallback((suggestion: CampusSuggestion) => {
    setSuggestions((prev) => [suggestion, ...prev]);
    setNotifications((prev) => [{
      id: `notif-${Date.now()}`,
      title: 'Campus suggestion received',
      message: `A suggestion was shared under ${suggestion.category}.`,
      timestamp: suggestion.createdAt,
      read: false,
      type: 'system',
    }, ...prev]);
  }, []);

  const handleCampusLifeTabChange = useCallback((tab: CampusLifeTab) => {
    setCampusLifeInitialTab(tab);
    navigate(CAMPUS_LIFE_VIEW_BY_TAB[tab]);
  }, [navigate]);

  return (
    <div className="app-shell app-workspace">
      <aside className="workspace-sidebar">
        <button type="button" onClick={() => navigate('home')} className="sidebar-brand" aria-label="CampusPulse overview">
          <CampusPulseLogo size="md" />
        </button>

        <div className="sidebar-campus-card">
          <span className="sidebar-campus-mark">SV</span>
          <span className="sidebar-campus-copy">
            <strong>Samarth Vidya Sankul</strong>
            <small>NMIET · NCER campus</small>
          </span>
          <span className="sidebar-campus-status" title="Campus platform available" />
        </div>

        <div className="sidebar-group">
          <p className="sidebar-label">WORKSPACE</p>
          <nav aria-label="Main navigation" className="sidebar-nav">
            {NAV_ITEMS.filter((item) => item.group === 'main' && ['home', 'map', 'student', 'track', 'campus-life'].includes(item.id)).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`sidebar-link ${view === id ? 'active' : ''}`}
                aria-current={view === id ? 'page' : undefined}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {view === id && <span className="sidebar-active-mark" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-group sidebar-life-group">
          <p className="sidebar-label">CAMPUS LIFE</p>
          <nav aria-label="Campus life navigation" className="sidebar-nav">
            {NAV_ITEMS.filter((item) => item.group === 'life').map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  const tab = id === 'notices' ? 'updates' : id === 'events' ? 'events' : id === 'lost-found' ? 'lost-found' : id === 'facilities' ? 'directory' : 'suggestions';
                  setCampusLifeInitialTab(tab);
                  navigate(id);
                }}
                className={`sidebar-link ${view === id ? 'active' : ''}`}
                aria-current={view === id ? 'page' : undefined}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {view === id && <span className="sidebar-active-mark" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-group sidebar-manage-group">
          <p className="sidebar-label">MANAGEMENT</p>
          <nav aria-label="Management navigation" className="sidebar-nav">
            {NAV_ITEMS.filter((item) => item.group === 'manage').map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`sidebar-link ${view === id ? 'active' : ''}`}
                aria-current={view === id ? 'page' : undefined}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {view === id && <span className="sidebar-active-mark" />}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-open-note">
            <span className="open-note-icon"><MapPin size={15} /></span>
            <span><strong>Open campus access</strong><small>No student account needed</small></span>
          </div>
          <p className="sidebar-version">CAMPUSPULSE <span>v3.1</span></p>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="topbar-mobile-brand">
            <button type="button" onClick={() => navigate('home')} aria-label="CampusPulse overview"><CampusPulseLogo size="sm" /></button>
          </div>
          <div className="topbar-breadcrumb">
            <span>Workspace</span><ChevronRight size={14} /><strong>{PAGE_TITLES[view]}</strong>
          </div>

          <div className="topbar-actions">
            <div className="topbar-search-wrap">
              <Search size={15} className="topbar-search-icon" />
              <input
                type="search"
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search campus, reports..."
                aria-label="Search campus, facilities and reports"
                className="topbar-search"
              />
              {globalResults.length > 0 && (
                <div className="search-results-popover">
                  <p className="search-results-label">CAMPUS SEARCH · {globalResults.length} RESULTS</p>
                  {globalResults.map((result) => (
                    <button
                      key={`${result.type}-${result.id}`}
                      type="button"
                      onClick={() => {
                        setGlobalSearch('');
                        if (result.type === 'ticket') handleQuickTrack(result.id);
                        else if (result.type === 'location') {
                          const location = locations.find((item) => item.id === result.id);
                          if (location) handleOpenMapLocation(location);
                        } else {
                          const targetView = result.type === 'event' ? 'events' : result.type === 'lost-found' ? 'lost-found' : 'notices';
                          navigate(targetView);
                        }
                      }}
                      className="search-result-item"
                    >
                      <span className="search-result-icon">{result.type === 'ticket' ? <Ticket size={14} /> : result.type === 'location' ? <MapPin size={14} /> : result.type === 'event' ? <CalendarDays size={14} /> : result.type === 'lost-found' ? <Package size={14} /> : <Megaphone size={14} />}</span>
                      <span><strong>{result.title}</strong><small>{result.subtitle}</small></span>
                      <ChevronRight size={14} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="topbar-notifications-wrap">
              <button
                type="button"
                onClick={() => setShowNotifs((current) => !current)}
                aria-label="Notification centre"
                aria-expanded={showNotifs}
                className={`topbar-icon-button ${showNotifs ? 'is-active' : ''}`}
              >
                <Bell size={17} />
                {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
              </button>
              {showNotifs && (
                <div className="notifications-popover">
                  <div className="popover-heading">
                    <div><strong>Notifications</strong><small>{unreadCount} unread updates</small></div>
                    <button type="button" onClick={() => setShowNotifs(false)} aria-label="Close notifications"><X size={16} /></button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })))}
                    className="mark-read-button"
                  >
                    Mark all as read
                  </button>
                  <div className="notification-list">
                    {notifications.slice(0, 8).map((notification) => (
                      <article key={notification.id} className={`notification-item ${notification.read ? '' : 'unread'}`}>
                        <span className="notification-dot" />
                        <div>
                          <strong>{notification.title}</strong>
                          <p>{notification.message}</p>
                          <small>{formatRelativeTime(notification.timestamp)}</small>
                        </div>
                      </article>
                    ))}
                    {notifications.length === 0 && <p className="notification-empty">You're all caught up.</p>}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle light and dark theme"
              className="topbar-icon-button theme-button"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>

        <main key={view} className="app-main animate-page-enter flex-1">
          {view === 'home' && (
            <HomeView
              selectedCampus={selectedCampus}
              onSelectCampus={setSelectedCampus}
              onNavigate={navigate}
              stats={stats}
              tickets={tickets}
              announcements={announcements}
              locations={locations}
              events={DEMO_CAMPUS_EVENTS}
              lostFoundCount={lostFoundItems.filter((item) => item.status === 'Open').length}
              noticeCount={announcements.length}
              suggestionCount={suggestions.length}
              favouriteLocationIds={favouriteLocationIds}
              onOpenMapLocation={handleOpenMapLocation}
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
              focusLocationId={mapFocusLocationId}
              favouriteLocationIds={favouriteLocationIds}
              onToggleFavourite={handleToggleFavourite}
              onSelectForReport={(location) => {
                setPreselectedLocId(location.id);
                if (location.institution !== 'Shared') setSelectedCampus(location.institution);
                setMapPickerMode(false);
                navigate('student');
              }}
              onTrackTicket={handleQuickTrack}
            />
          )}

          {view === 'track' && <TicketTracking tickets={tickets} initialQuery={trackingQuery} />}

          {(['campus-life', 'notices', 'events', 'lost-found', 'facilities', 'suggestions'] as AppView[]).includes(view) && (
            <CampusLife
              announcements={announcements}
              initialTab={view === 'notices' ? 'updates' : view === 'events' ? 'events' : view === 'lost-found' ? 'lost-found' : view === 'facilities' ? 'directory' : view === 'suggestions' ? 'suggestions' : campusLifeInitialTab}
              events={DEMO_CAMPUS_EVENTS}
              locations={locations}
              lostFoundItems={lostFoundItems}
              favouriteLocationIds={favouriteLocationIds}
              onToggleFavourite={handleToggleFavourite}
              onOpenMap={handleOpenMapLocation}
              onAddLostFoundItem={(item) => setLostFoundItems((prev) => [item, ...prev])}
              onUpdateLostFoundItem={handleUpdateLostFoundItem}
              suggestions={suggestions}
              onAddSuggestion={handleAddSuggestion}
              onTabChange={handleCampusLifeTabChange}
            />
          )}

          {view === 'admin' && (
            <AdminDashboard
              tickets={tickets}
              locations={locations}
              announcements={announcements}
              onUpdateTicket={handleUpdateTicket}
              onUpdateLocation={(updated) =>
                setLocations((prev) => prev.map((location) => (location.id === updated.id ? updated : location)))
              }
              onAddLocation={(created) => setLocations((prev) => [...prev, created])}
              onAddAnnouncement={(announcement) =>
                setAnnouncements((prev) => [
                  { ...announcement, id: `ann-${Date.now()}`, createdAt: new Date().toISOString() },
                  ...prev,
                ])
              }
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} CampusPulse</span>
          <span>Samarth Vidya Sankul · NMIET &amp; NCER · Vishnupuri, Talegaon Dabhade</span>
          <span>Prototype · Data stored locally in this browser</span>
        </footer>
      </div>

      <nav aria-label="Mobile navigation" className="workspace-mobile-nav">
        {NAV_ITEMS.filter((item) => item.group === 'main' && ['home', 'map', 'student', 'track', 'campus-life'].includes(item.id)).map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => navigate(id)} className={view === id ? 'active' : ''}>
            <Icon size={18} /><span>{label === 'Report an issue' ? 'Report' : label === 'Track a report' ? 'Track' : label}</span>
          </button>
        ))}
        <button type="button" onClick={() => navigate('admin')} className={view === 'admin' ? 'active' : ''}>
          <ShieldCheck size={18} /><span>Admin</span>
        </button>
      </nav>
    </div>
  );
}
