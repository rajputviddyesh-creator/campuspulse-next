import { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowDownToLine, ArrowRight, Bookmark, CalendarDays, CheckCircle2, Clock3, Filter,
  Heart, Lightbulb, MapPin, Megaphone, MessageSquare, Package, Plus, Search, Send, ShieldCheck, Sparkles,
  Tag, X,
} from 'lucide-react';
import type { CampusAnnouncement, CampusEvent, CampusLocation, CampusSuggestion, LostFoundItem } from '../types';
import { formatRelativeTime } from '../lib/reportUtils';

interface CampusLifeProps {
  announcements: CampusAnnouncement[];
  initialTab?: Tab;
  events: CampusEvent[];
  locations: CampusLocation[];
  lostFoundItems: LostFoundItem[];
  favouriteLocationIds: string[];
  onToggleFavourite: (id: string) => void;
  onOpenMap: (location: CampusLocation) => void;
  onAddLostFoundItem: (item: LostFoundItem) => void;
  onUpdateLostFoundItem: (id: string, status: LostFoundItem['status']) => void;
  suggestions: CampusSuggestion[];
  onAddSuggestion: (suggestion: CampusSuggestion) => void;
  onTabChange?: (tab: Tab) => void;
}

export type CampusLifeTab = 'updates' | 'events' | 'lost-found' | 'directory' | 'suggestions';
type Tab = CampusLifeTab;

const formatDate = (value: string) => new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
}).format(new Date(value));

const formatTime = (value: string) => new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric', minute: '2-digit',
}).format(new Date(value));

function downloadCalendarEvent(event: CampusEvent) {
  const toStamp = (date: string) => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const content = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CampusPulse//Campus Events//EN', 'BEGIN:VEVENT',
    `UID:${event.id}@campuspulse`, `DTSTAMP:${toStamp(new Date().toISOString())}`,
    `DTSTART:${toStamp(event.startsAt)}`, `DTEND:${toStamp(event.endsAt ?? new Date(new Date(event.startsAt).getTime() + 60 * 60_000).toISOString())}`,
    `SUMMARY:${escape(event.title)}`, `DESCRIPTION:${escape(event.description)}`,
    `LOCATION:${escape(event.venue)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export function CampusLife({
  announcements, initialTab = 'updates', events, locations, lostFoundItems, favouriteLocationIds,
  onToggleFavourite, onOpenMap, onAddLostFoundItem, onUpdateLostFoundItem, suggestions, onAddSuggestion, onTabChange,
}: CampusLifeProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState('');
  const [noticeFilter, setNoticeFilter] = useState<'All' | 'NMIET' | 'NCER'>('All');
  const [itemFilter, setItemFilter] = useState<'All' | 'Lost' | 'Found'>('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    kind: 'Lost' as LostFoundItem['kind'], itemName: '', category: 'Personal item',
    description: '', location: '', incidentDate: new Date().toISOString().slice(0, 10), contact: '',
  });
  const [formError, setFormError] = useState('');
  const [suggestionForm, setSuggestionForm] = useState({ category: 'Facilities' as CampusSuggestion['category'], location: '', message: '' });
  const [suggestionError, setSuggestionError] = useState('');

  const visibleAnnouncements = useMemo(() => announcements.filter((item) => {
    const matchesCampus = noticeFilter === 'All' || item.institution === 'All' || item.institution === noticeFilter;
    const matchesText = !query || `${item.title} ${item.message} ${item.institution}`.toLowerCase().includes(query.toLowerCase());
    return matchesCampus && matchesText;
  }), [announcements, noticeFilter, query]);

  const visibleEvents = useMemo(() => events
    .filter((item) => new Date(item.startsAt).getTime() >= new Date(new Date().toDateString()).getTime())
    .filter((item) => !query || `${item.title} ${item.description} ${item.venue} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()), [events, query]);

  const visibleItems = useMemo(() => lostFoundItems
    .filter((item) => itemFilter === 'All' || item.kind === itemFilter)
    .filter((item) => !query || `${item.itemName} ${item.description} ${item.location} ${item.category}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [lostFoundItems, itemFilter, query]);

  const visibleSuggestions = useMemo(() => suggestions
    .filter((item) => !query || `${item.category} ${item.message} ${item.location}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [suggestions, query]);

  const visibleLocations = useMemo(() => locations
    .filter((location) => !query || `${location.name} ${location.facilityType} ${location.buildingCode} ${location.description} ${location.floorInfo}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(favouriteLocationIds.includes(b.id)) - Number(favouriteLocationIds.includes(a.id)) || a.name.localeCompare(b.name)),
  [locations, query, favouriteLocationIds]);

  const submitLostFound = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.itemName.trim().length < 2 || form.location.trim().length < 2 || form.description.trim().length < 8) {
      setFormError('Add an item name, a campus location and a little more description.');
      return;
    }
    const item: LostFoundItem = {
      ...form,
      id: `lf-${Date.now()}`,
      itemName: form.itemName.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      contact: form.contact.trim(),
      status: 'Open',
      createdAt: new Date().toISOString(),
      isDemo: false,
    };
    onAddLostFoundItem(item);
    setForm({ kind: 'Lost', itemName: '', category: 'Personal item', description: '', location: '', incidentDate: new Date().toISOString().slice(0, 10), contact: '' });
    setFormError('');
    setShowForm(false);
    setTab('lost-found');
    onTabChange?.('lost-found');
  };

  const submitSuggestion = (event: React.FormEvent) => {
    event.preventDefault();
    if (suggestionForm.message.trim().length < 12) {
      setSuggestionError('Please add a little more detail (at least 12 characters).');
      return;
    }
    onAddSuggestion({
      id: `suggestion-${Date.now()}`,
      category: suggestionForm.category,
      location: suggestionForm.location.trim(),
      message: suggestionForm.message.trim(),
      createdAt: new Date().toISOString(),
      status: 'Received',
    });
    setSuggestionForm({ category: 'Facilities', location: '', message: '' });
    setSuggestionError('');
  };

  const tabs: Array<{ id: Tab; label: string; icon: LucideIcon; count?: number }> = [
    { id: 'updates', label: 'Notices', icon: Megaphone, count: announcements.length },
    { id: 'events', label: 'Events', icon: CalendarDays, count: events.length },
    { id: 'lost-found', label: 'Lost & found', icon: Package, count: lostFoundItems.filter((item) => item.status === 'Open').length },
    { id: 'directory', label: 'Facilities', icon: MapPin, count: locations.length },
    { id: 'suggestions', label: 'Suggestion box', icon: Lightbulb, count: suggestions.length },
  ];

  return (
    <div className="campus-life-page">
      <header className="campus-life-heading">
        <div>
          <p className="eyebrow">CAMPUS LIFE <span className="eyebrow-dot" /></p>
          <h1 className="page-title">Everything around campus.</h1>
          <p className="page-description">Stay informed, discover what's on, find facilities and help reunite people with their belongings.</p>
        </div>
        <div className="campus-life-heading-note"><ShieldCheck size={15} /> Open access · No account required</div>
      </header>

      <section className="campus-life-metrics" aria-label="Campus life summary">
        <div><span className="life-metric-icon"><Megaphone size={17} /></span><span><strong>{announcements.length}</strong><small>Campus notices</small></span></div>
        <div><span className="life-metric-icon"><CalendarDays size={17} /></span><span><strong>{visibleEvents.length}</strong><small>Upcoming sample events</small></span></div>
        <div><span className="life-metric-icon"><Package size={17} /></span><span><strong>{lostFoundItems.filter((item) => item.status === 'Open').length}</strong><small>Open lost & found posts</small></span></div>
        <div><span className="life-metric-icon"><Bookmark size={17} /></span><span><strong>{favouriteLocationIds.length}</strong><small>Saved places</small></span></div>
        <div><span className="life-metric-icon"><Lightbulb size={17} /></span><span><strong>{suggestions.length}</strong><small>Suggestions shared</small></span></div>
      </section>

      <div className="campus-life-toolbar">
        <nav className="campus-life-tabs" aria-label="Campus life sections">
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button key={id} type="button" className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setQuery(''); onTabChange?.(id); }}>
              <Icon size={15} /><span>{label}</span><small>{count}</small>
            </button>
          ))}
        </nav>
        <div className="campus-life-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${tab === 'updates' ? 'notices' : tab === 'events' ? 'events' : tab === 'lost-found' ? 'items' : 'facilities'}...`} /></div>
      </div>

      {tab === 'updates' && (
        <section className="life-panel">
          <div className="life-panel-heading">
            <div><h2>Notice board</h2><p>Important information for the NMIET · NCER campus</p></div>
            <div className="life-filter-pills"><Filter size={14} />{(['All', 'NMIET', 'NCER'] as const).map((value) => <button key={value} className={noticeFilter === value ? 'selected' : ''} onClick={() => setNoticeFilter(value)} type="button">{value}</button>)}</div>
          </div>
          <div className="life-notice-list">
            {visibleAnnouncements.map((notice) => (
              <article key={notice.id} className="life-notice-card">
                <div className={`life-notice-icon tone-${notice.severity}`}><Megaphone size={17} /></div>
                <div className="life-notice-body">
                  <div className="life-item-meta"><span className="life-tag">{notice.institution === 'All' ? 'Shared campus' : notice.institution}</span><span>{formatRelativeTime(notice.createdAt)}</span>{notice.severity !== 'info' && <span className={`life-severity ${notice.severity}`}>{notice.severity}</span>}</div>
                  <h3>{notice.title}</h3><p>{notice.message}</p>
                </div>
              </article>
            ))}
            {visibleAnnouncements.length === 0 && <EmptyPanel title="No matching notices" message="Try another search or campus filter." />}
          </div>
        </section>
      )}

      {tab === 'events' && (
        <section className="life-panel">
          <div className="life-panel-heading"><div><h2>Upcoming events</h2><p>Discover workshops, competitions and campus activities.</p></div><span className="life-readonly-note"><Sparkles size={13} /> Event samples</span></div>
          <div className="life-event-grid">
            {visibleEvents.map((event) => (
              <article key={event.id} className="life-event-card">
                <div className="life-event-date"><strong>{new Date(event.startsAt).getDate()}</strong><span>{new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(new Date(event.startsAt))}</span></div>
                <div className="life-event-content">
                  <div className="life-item-meta"><span className="life-tag">{event.category}</span><span>{event.institution === 'All' ? 'Shared campus' : event.institution}</span>{event.isDemo && <span className="life-demo-tag">Demo</span>}</div>
                  <h3>{event.title}</h3><p>{event.description}</p>
                  <div className="life-event-details"><span><Clock3 size={13} /> {formatTime(event.startsAt)}</span><span><MapPin size={13} /> {event.venue}</span><span>{event.organizer}</span></div>
                  <button type="button" className="life-inline-action" onClick={() => downloadCalendarEvent(event)}><ArrowDownToLine size={14} /> Add to calendar</button>
                </div>
              </article>
            ))}
            {visibleEvents.length === 0 && <EmptyPanel title="No upcoming events found" message="There are no events matching this search." />}
          </div>
          <p className="life-data-note">These are illustrative sample events, not verified college announcements. Replace them with confirmed event details before presenting as live information.</p>
        </section>
      )}

      {tab === 'lost-found' && (
        <section className="life-panel">
          <div className="life-panel-heading"><div><h2>Lost & found board</h2><p>Post a lost or found item and help it get back to its owner.</p></div><button type="button" className="life-primary-button" onClick={() => setShowForm((value) => !value)}><Plus size={15} /> {showForm ? 'Close form' : 'Post an item'}</button></div>
          {showForm && (
            <form className="life-report-form" onSubmit={submitLostFound}>
              <div className="life-form-top"><strong>New lost & found post</strong><button type="button" onClick={() => setShowForm(false)} aria-label="Close form"><X size={17} /></button></div>
              <div className="life-form-grid">
                <label>Post type<select value={form.kind} onChange={(event) => setForm((prev) => ({ ...prev, kind: event.target.value as LostFoundItem['kind'] }))}><option>Lost</option><option>Found</option></select></label>
                <label>Item name<input value={form.itemName} onChange={(event) => setForm((prev) => ({ ...prev, itemName: event.target.value }))} placeholder="e.g. Blue water bottle" maxLength={60} /></label>
                <label>Category<select value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}>{['Personal item', 'Electronics', 'Study materials', 'ID or documents', 'Clothing', 'Keys', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></label>
                <label>Campus location<input value={form.location} onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))} placeholder="e.g. C Wing library" maxLength={80} /></label>
                <label>Date<input type="date" value={form.incidentDate} onChange={(event) => setForm((prev) => ({ ...prev, incidentDate: event.target.value }))} /></label>
                <label>Contact or collection note <span>Optional</span><input value={form.contact} onChange={(event) => setForm((prev) => ({ ...prev, contact: event.target.value }))} placeholder="e.g. Ask at the library desk" maxLength={100} /></label>
              </div>
              <label className="life-full-label">Description<textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="Add identifying details without sharing sensitive personal information." maxLength={400} rows={3} /></label>
              {formError && <p className="life-form-error">{formError}</p>}
              <div className="life-form-footer"><span>Posts are saved in this browser only in this demo.</span><button type="submit" className="life-primary-button"><Send size={14} /> Publish post</button></div>
            </form>
          )}
          <div className="life-board-controls">{(['All', 'Lost', 'Found'] as const).map((value) => <button type="button" key={value} className={itemFilter === value ? 'selected' : ''} onClick={() => setItemFilter(value)}>{value}</button>)}</div>
          <div className="life-lost-grid">
            {visibleItems.map((item) => (
              <article className="life-lost-card" key={item.id}>
                <div className="life-lost-card-top"><span className={`life-kind ${item.kind.toLowerCase()}`}>{item.kind}</span><span className={`life-status ${item.status.toLowerCase()}`}>{item.status}</span></div>
                <h3>{item.itemName}</h3><span className="life-category"><Tag size={12} /> {item.category}</span>
                <p>{item.description}</p>
                <div className="life-lost-meta"><span><MapPin size={13} /> {item.location}</span><span><CalendarDays size={13} /> {formatDate(item.incidentDate)}</span></div>
                {item.contact && <div className="life-contact-note">{item.contact}</div>}
                {item.status === 'Open' && <button type="button" className="life-inline-action" onClick={() => onUpdateLostFoundItem(item.id, 'Closed')}><CheckCircle2 size={14} /> Mark as resolved</button>}
                {item.isDemo && <small className="life-demo-caption">Example listing</small>}
              </article>
            ))}
            {visibleItems.length === 0 && <EmptyPanel title="No items found" message="Try another filter or create the first post." />}
          </div>
          <p className="life-data-note">Demo posts and posts you create are stored only in this browser. They are not shared with other devices or students until a backend is connected.</p>
        </section>
      )}

      {tab === 'directory' && (
        <section className="life-panel">
          <div className="life-panel-heading"><div><h2>Campus facilities</h2><p>Browse campus places and save the locations you visit most.</p></div><span className="life-readonly-note"><MapPin size={13} /> {locations.length} places</span></div>
          <div className="life-facility-grid">
            {visibleLocations.map((location) => {
              const favourite = favouriteLocationIds.includes(location.id);
              return <article className="life-facility-card" key={location.id}>
                <div className="life-facility-icon"><MapPin size={16} /></div>
                <div className="life-facility-copy"><div className="life-item-meta"><span className="life-tag">{location.facilityType}</span><span>{location.institution}</span></div><h3>{location.name}</h3><p>{location.buildingCode || location.floorInfo || location.description}</p></div>
                <button type="button" className={`life-favourite ${favourite ? 'is-favourite' : ''}`} onClick={() => onToggleFavourite(location.id)} aria-label={favourite ? `Remove ${location.name} from saved places` : `Save ${location.name}`} title={favourite ? 'Remove saved place' : 'Save place'}><Heart size={16} fill={favourite ? 'currentColor' : 'none'} /></button>
                <button type="button" className="life-open-map" onClick={() => onOpenMap(location)}>Open on map <ArrowRight size={13} /></button>
              </article>;
            })}
            {visibleLocations.length === 0 && <EmptyPanel title="No facilities match" message="Try a different search term." />}
          </div>
        </section>
      )}

      {tab === 'suggestions' && (
        <section className="life-panel">
          <div className="life-panel-heading"><div><h2>Anonymous suggestion box</h2><p>Share a practical idea to make campus life better. No name or student account is requested.</p></div><span className="life-readonly-note"><MessageSquare size={13} /> Open to everyone</span></div>
          <form className="life-report-form suggestion-form" onSubmit={submitSuggestion}>
            <div className="life-form-top"><strong>Share a suggestion</strong><span className="life-tag">Anonymous</span></div>
            <div className="life-form-grid">
              <label>Topic<select value={suggestionForm.category} onChange={(event) => setSuggestionForm((prev) => ({ ...prev, category: event.target.value as CampusSuggestion['category'] }))}>{(['Facilities', 'Academics', 'Food & mess', 'Events', 'Safety & accessibility', 'Other'] as const).map((value) => <option key={value}>{value}</option>)}</select></label>
              <label>Related campus location <span>Optional</span><input value={suggestionForm.location} onChange={(event) => setSuggestionForm((prev) => ({ ...prev, location: event.target.value }))} placeholder="e.g. Library, canteen, A Wing" maxLength={80} /></label>
            </div>
            <label className="life-full-label">Your idea<textarea value={suggestionForm.message} onChange={(event) => setSuggestionForm((prev) => ({ ...prev, message: event.target.value }))} placeholder="What would make the campus experience better?" maxLength={600} rows={4} /></label>
            {suggestionError && <p className="life-form-error">{suggestionError}</p>}
            <div className="life-form-footer"><span>Suggestions are stored in this browser only in this prototype.</span><button type="submit" className="life-primary-button"><Send size={14} /> Send suggestion</button></div>
          </form>
          <div className="suggestion-list-heading"><h3>Suggestions on this device</h3><span>{visibleSuggestions.length} entries</span></div>
          <div className="suggestion-list">
            {visibleSuggestions.map((item) => <article className="suggestion-card" key={item.id}>
              <div className="life-item-meta"><span className="life-tag">{item.category}</span><span>{formatRelativeTime(item.createdAt)}</span><span className="suggestion-status">{item.status}</span></div>
              <p>{item.message}</p>
              {item.location && <small><MapPin size={12} /> {item.location}</small>}
            </article>)}
            {visibleSuggestions.length === 0 && <EmptyPanel title="No suggestions yet" message="Share the first idea for improving campus life." />}
          </div>
          <p className="life-data-note">This is an anonymous local prototype. Suggestions are not sent to college staff or shared with other browsers until a secure backend is connected.</p>
        </section>
      )}
    </div>
  );
}

function EmptyPanel({ title, message }: { title: string; message: string }) {
  return <div className="life-empty-state"><Search size={20} /><strong>{title}</strong><span>{message}</span></div>;
}
