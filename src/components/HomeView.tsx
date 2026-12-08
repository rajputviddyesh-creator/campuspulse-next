import type { ReactNode } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Clock3,
  ClipboardList,
  Compass,
  MapPin,
  Megaphone,
  Navigation,
  Package,
  Lightbulb,
  Plus,
  Search,
  ShieldCheck,
  Star,
  TicketCheck,
  Wrench,
} from 'lucide-react';
import type { AppView, CampusAnnouncement, CampusEvent, CampusLocation, Institution, Ticket, TicketStats } from '../types';
import { INSTITUTION_DETAILS } from '../types';
import { formatRelativeTime } from '../lib/reportUtils';
import { InstitutionBadge, StatusBadge } from './Shared';

interface HomeViewProps {
  selectedCampus: Institution;
  onSelectCampus: (inst: Institution) => void;
  onNavigate: (view: AppView) => void;
  stats: TicketStats;
  tickets: Ticket[];
  announcements: CampusAnnouncement[];
  locations: CampusLocation[];
  events: CampusEvent[];
  lostFoundCount: number;
  noticeCount: number;
  suggestionCount: number;
  favouriteLocationIds: string[];
  onOpenMapLocation: (location: CampusLocation) => void;
  onQuickTrack: (ticketId: string) => void;
}

const today = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
}).format(new Date());

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', weekday: 'short' }).format(new Date(value));
}

export function HomeView({
  selectedCampus,
  onSelectCampus,
  onNavigate,
  stats,
  tickets,
  announcements,
  locations,
  events,
  lostFoundCount,
  noticeCount,
  suggestionCount,
  favouriteLocationIds,
  onOpenMapLocation,
  onQuickTrack,
}: HomeViewProps) {
  const recentActivity = tickets.slice(0, 3);
  const campusCards: Institution[] = ['NMIET', 'NCER'];
  const featuredIds = ['nmiet-wing-a', 'ncer-wing-b', 'nmiet-wing-c-library', 'campus-canteen', 'nmiet-ground', 'boys-hostel'];
  const featuredLocations = featuredIds.map((id) => locations.find((location) => location.id === id)).filter((location): location is CampusLocation => Boolean(location));
  const favouriteLocations = favouriteLocationIds.map((id) => locations.find((location) => location.id === id)).filter((location): location is CampusLocation => Boolean(location));
  const upcomingEvents = events.filter((event) => new Date(event.startsAt).getTime() >= Date.now()).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 2);

  return (
    <div className="dashboard-page home-redesign">
      <section className="home-welcome-row">
        <div>
          <p className="eyebrow">SAMARTH VIDYA SANKUL <span className="eyebrow-dot" /></p>
          <h1 className="page-title">Your campus, in one place.</h1>
          <p className="page-description">Find rooms and facilities, discover what is happening, and keep campus issues moving.</p>
        </div>
        <div className="home-date-pill"><CalendarDays size={15} /><span>{today}</span><span className="home-date-divider"/><MapPin size={14}/><span>Talegaon Dabhade</span></div>
      </section>

      <section className="home-map-hero">
        <div className="home-map-hero-copy">
          <span className="home-hero-overline"><Compass size={14}/> THE CAMPUS GUIDE</span>
          <h2>Get there.<br/><span>Know what's happening.</span></h2>
          <p>Explore NMIET and NCER, find the right building, and get walking directions without needing an account.</p>
          <div className="home-hero-actions">
            <button type="button" onClick={() => onNavigate('map')} className="home-primary-action"><Navigation size={16}/> Open campus navigator <ArrowUpRight size={15}/></button>
            <button type="button" onClick={() => onNavigate('notices')} className="home-secondary-action"><CalendarDays size={15}/> Campus updates</button>
          </div>
          <div className="home-hero-footnote"><span className="home-status-dot"/> Open access <span>·</span> No student sign-in required <span>·</span> NMIET + NCER</div>
        </div>
        <button type="button" className="home-map-visual" onClick={() => onNavigate('map')} aria-label="Open interactive campus map">
          <div className="home-map-visual-top"><span><span className="home-map-live-dot"/> CAMPUS MAP</span><span>OPEN EXPLORER <ArrowUpRight size={13}/></span></div>
          <div className="home-schematic" aria-hidden="true">
            <div className="schematic-road schematic-road-a"/><div className="schematic-road schematic-road-b"/><div className="schematic-path schematic-path-a"/><div className="schematic-path schematic-path-b"/>
            <div className="schematic-building schematic-wing-a"><Building2 size={17}/><b>WING A</b><small>NMIET</small></div>
            <div className="schematic-building schematic-wing-b"><Building2 size={17}/><b>WING B</b><small>NCER · SHARED</small></div>
            <div className="schematic-building schematic-wing-c"><BookOpen size={16}/><b>WING C</b><small>LIBRARY</small></div>
            <div className="schematic-ground"><span>SPORTS GROUND</span></div>
            <div className="schematic-hostel">HOSTEL</div>
            <div className="schematic-pin"><MapPin size={14} fill="currentColor"/></div>
            <span className="schematic-caption">VISHNUPURI CAMPUS</span>
          </div>
          <div className="home-map-visual-footer"><span>Interactive map · satellite & street views</span><span>Explore places <ArrowRight size={14}/></span></div>
        </button>
      </section>

      <section className="home-overview-strip" aria-label="Campus overview">
        <OverviewMetric icon={<MapPin size={17}/>} label="Mapped places" value={locations.length.toLocaleString('en-IN')} note="Campus & nearby"/>
        <OverviewMetric icon={<Star size={17}/>} label="Saved places" value={favouriteLocationIds.length.toLocaleString('en-IN')} note="On this browser"/>
        <OverviewMetric icon={<Clock3 size={17}/>} label="Awaiting action" value={stats.pending.toLocaleString('en-IN')} note="Campus reports"/>
        <OverviewMetric icon={<ShieldCheck size={17}/>} label="Resolved" value={stats.resolved.toLocaleString('en-IN')} note="Closed reports"/>
      </section>

      <section className="home-quick-access-section" aria-label="Campus services and shortcuts">
        <div className="home-section-heading">
          <div><p className="eyebrow">CAMPUS AT A GLANCE</p><h2>Everything you need, one click away</h2><p>Open the campus tools directly — no account or sign-in required.</p></div>
          <span className="home-open-access-tag"><ShieldCheck size={13}/> Open access</span>
        </div>
        <div className="home-quick-access-grid">
          <button type="button" className="home-access-card home-access-featured" onClick={() => onNavigate('lost-found')}>
            <span className="home-access-icon access-tone-amber"><Package size={19}/></span>
            <span className="home-access-copy"><strong>Lost &amp; Found</strong><small>{lostFoundCount} open listing{lostFoundCount === 1 ? '' : 's'} · Report or check an item.</small></span>
            <span className="home-access-link">Open board <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('notices')}>
            <span className="home-access-icon access-tone-blue"><Megaphone size={19}/></span>
            <span className="home-access-copy"><strong>Notice board</strong><small>{noticeCount} notice{noticeCount === 1 ? '' : 's'} · College updates and circulars.</small></span>
            <span className="home-access-link">View notices <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('events')}>
            <span className="home-access-icon access-tone-violet"><CalendarDays size={19}/></span>
            <span className="home-access-copy"><strong>Events &amp; workshops</strong><small>{events.length} listing{events.length === 1 ? '' : 's'} · Activities and competitions.</small></span>
            <span className="home-access-link">Explore events <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('facilities')}>
            <span className="home-access-icon access-tone-green"><Building2 size={19}/></span>
            <span className="home-access-copy"><strong>Facilities directory</strong><small>Library, labs, sports, food and campus services.</small></span>
            <span className="home-access-link">Browse places <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('suggestions')}>
            <span className="home-access-icon access-tone-slate"><Lightbulb size={19}/></span>
            <span className="home-access-copy"><strong>Suggestion box</strong><small>{suggestionCount} suggestion{suggestionCount === 1 ? '' : 's'} shared · Add your idea.</small></span>
            <span className="home-access-link">Share an idea <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('student')}>
            <span className="home-access-icon access-tone-red"><ClipboardList size={19}/></span>
            <span className="home-access-copy"><strong>Report an issue</strong><small>Flag a maintenance or campus problem.</small></span>
            <span className="home-access-link">Create report <ArrowUpRight size={14}/></span>
          </button>
          <button type="button" className="home-access-card" onClick={() => onNavigate('track')}>
            <span className="home-access-icon access-tone-cyan"><Search size={19}/></span>
            <span className="home-access-copy"><strong>Track a report</strong><small>Check the latest status of a ticket.</small></span>
            <span className="home-access-link">Track ticket <ArrowUpRight size={14}/></span>
          </button>
        </div>
      </section>

      <section className="home-section-block">
        <div className="home-section-heading">
          <div><p className="eyebrow">FIND YOUR WAY</p><h2>Popular campus destinations</h2><p>Jump straight to the places students look for most.</p></div>
          <button type="button" onClick={() => onNavigate('map')} className="home-text-link">All campus locations <ArrowRight size={15}/></button>
        </div>
        <div className="home-destination-grid">
          {featuredLocations.map((location, index) => (
            <button type="button" key={location.id} className="home-destination-card" onClick={() => onOpenMapLocation(location)}>
              <span className={`home-destination-icon destination-tone-${index % 4}`}>
                {location.facilityType === 'Library' ? <BookOpen size={18}/> : location.facilityType === 'Sports' ? <Activity size={18}/> : location.facilityType === 'Hostel' ? <Building2 size={18}/> : location.facilityType === 'Canteen' ? <Building2 size={18}/> : <MapPin size={18}/>}
              </span>
              <span className="home-destination-copy"><strong>{location.name.replace(' — ', ' · ')}</strong><small>{location.facilityType} <span>·</span> {location.institution}</small></span>
              <ArrowUpRight size={16} className="home-destination-arrow"/>
            </button>
          ))}
        </div>
      </section>

      {favouriteLocations.length > 0 && (
        <section className="home-favourites-row">
          <div className="home-favourites-heading"><span className="home-fav-icon"><Star size={15}/></span><div><strong>Your saved places</strong><small>Quick access on this device</small></div></div>
          <div className="home-favourites-list">{favouriteLocations.slice(0, 4).map((location) => <button type="button" key={location.id} onClick={() => onOpenMapLocation(location)}>{location.name}<ArrowUpRight size={13}/></button>)}</div>
        </section>
      )}

      <section className="home-dual-panels">
        <div className="home-content-panel">
          <div className="home-panel-heading"><div><p className="eyebrow">CAMPUS BULLETIN</p><h2>Latest notices</h2></div><button type="button" onClick={() => onNavigate('notices')} className="home-text-link">View all <ArrowRight size={14}/></button></div>
          {announcements.length ? <div className="home-notice-list">{announcements.slice(0, 3).map((notice) => <article className="home-notice" key={notice.id}><div className="home-notice-top"><InstitutionBadge institution={notice.institution}/><span>{formatRelativeTime(notice.createdAt)}</span></div><h3>{notice.title}</h3><p>{notice.message}</p></article>)}</div> : <div className="home-empty-panel"><Bell size={19}/>No new campus notices.</div>}
        </div>
        <div className="home-content-panel">
          <div className="home-panel-heading"><div><p className="eyebrow">WHAT'S NEXT</p><h2>Upcoming events</h2></div><button type="button" onClick={() => onNavigate('events')} className="home-text-link">Event board <ArrowRight size={14}/></button></div>
          {upcomingEvents.length ? <div className="home-event-list">{upcomingEvents.map((event) => <article className="home-event" key={event.id}><div className="home-event-date"><strong>{new Date(event.startsAt).getDate()}</strong><span>{new Intl.DateTimeFormat('en-IN',{month:'short'}).format(new Date(event.startsAt))}</span></div><div className="home-event-copy"><div><span>{event.category}</span>{event.isDemo && <em>Sample listing</em>}</div><h3>{event.title}</h3><p><MapPin size={12}/>{event.venue} <span>·</span> {formatEventDate(event.startsAt)}</p></div><ArrowUpRight size={15}/></article>)}</div> : <div className="home-empty-panel"><CalendarDays size={19}/>No upcoming events listed.</div>}
        </div>
      </section>

      <section className="home-service-row">
        <div><p className="eyebrow">CAMPUS SERVICES</p><h2>Need to get something done?</h2><p>Report an issue, check a ticket, or browse student services.</p></div>
        <div className="home-service-actions">
          <button type="button" onClick={() => onNavigate('student')}><Plus size={16}/><span><strong>Report an issue</strong><small>Send a maintenance request</small></span><ArrowUpRight size={15}/></button>
          <button type="button" onClick={() => onNavigate('track')}><Search size={16}/><span><strong>Track a report</strong><small>Check an existing ticket</small></span><ArrowUpRight size={15}/></button>
          <button type="button" onClick={() => onNavigate('facilities')}><Building2 size={16}/><span><strong>Facilities directory</strong><small>Find campus services and amenities</small></span><ArrowUpRight size={15}/></button>
        </div>
      </section>

      <section className="home-bottom-row">
        <div className="home-content-panel home-reports-panel">
          <div className="home-panel-heading"><div><p className="eyebrow">ISSUE TRACKER</p><h2>Recent reports</h2></div><button type="button" onClick={() => onNavigate('track')} className="home-text-link">All reports <ArrowRight size={14}/></button></div>
          {recentActivity.length ? <div className="home-report-list">{recentActivity.map((ticket) => <button type="button" className="home-report-row" key={ticket.id} onClick={() => onQuickTrack(ticket.id)}><span className="home-report-icon"><Wrench size={16}/></span><span className="home-report-copy"><strong>{ticket.category}</strong><small>{ticket.id} · {ticket.building}</small></span><StatusBadge status={ticket.status}/><ArrowUpRight size={14}/></button>)}</div> : <div className="home-empty-panel"><TicketCheck size={19}/>No reports have been submitted yet.</div>}
        </div>
        <div className="home-institution-panel">
          <div className="home-panel-heading"><div><p className="eyebrow">ONE SHARED CAMPUS</p><h2>Institutions</h2></div></div>
          <div className="home-institution-list">{campusCards.map((code) => { const info = INSTITUTION_DETAILS[code]; const selected = selectedCampus === code; return <article key={code} className="home-institution-card"><div><InstitutionBadge institution={code}/><h3>{code}</h3><p>{info.fullName}</p></div><button type="button" onClick={() => { onSelectCampus(code); onNavigate('student'); }} aria-label={`Report an issue for ${code}`}><Plus size={15}/> Report</button>{selected && <span className="home-selected-label">Selected for report</span>}</article>; })}</div>
        </div>
      </section>

      <div className="home-footer-note"><span><MapPin size={15}/></span><p><strong>Designed for Samarth Vidya Sankul</strong><small>Campus information and saved preferences are currently stored in this browser. Event cards marked “Sample listing” are demonstration entries.</small></p><button type="button" onClick={() => onNavigate('map')}>Open navigator <ArrowUpRight size={14}/></button></div>
    </div>
  );
}

function OverviewMetric({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note: string }) {
  return <article className="home-overview-metric"><span>{icon}</span><div><small>{label}</small><strong>{value}</strong><em>{note}</em></div></article>;
}
