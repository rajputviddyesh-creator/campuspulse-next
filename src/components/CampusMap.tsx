import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Target,
} from 'lucide-react';
import type { CampusLocation, FacilityType, Institution, Ticket } from '../types';
import { FACILITY_TYPES } from '../types';
import { CAMPUS_CENTER, FACILITY_COLORS } from '../lib/campusData';
import { InstitutionBadge, PriorityBadge } from './Shared';
import { CampusMap3D } from './CampusMap3D';

interface CampusMapProps {
  locations: CampusLocation[];
  tickets: Ticket[];
  pickerMode: boolean;
  theme?: 'dark' | 'light';
  onSelectForReport: (location: CampusLocation) => void;
  onTrackTicket: (ticketId: string) => void;
}

function createFacilityIcon(color: string, isHub: boolean, issueCount: number): L.DivIcon {
  const size = isHub ? 34 : 26;
  const badge =
    issueCount > 0
      ? `<span style="position:absolute;top:-5px;right:-5px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;border-radius:9999px;min-width:16px;height:16px;display:flex;align-items:center;justify-content:center;padding:0 3px;border:1.5px solid #070B18;">${issueCount}</span>`
      : '';

  return L.divIcon({
    className: 'custom-pulse-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `
      <div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${color}22;border:2px solid ${color};box-shadow:0 0 14px ${color}88;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);">
        <div style="width:${isHub ? 12 : 9}px;height:${isHub ? 12 : 9}px;border-radius:9999px;background:${color};"></div>
        ${badge}
      </div>
    `,
  });
}

function MapFlyTo({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.9 });
  }, [center, zoom, map]);
  return null;
}

function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

export function CampusMap({
  locations,
  tickets,
  pickerMode,
  theme = 'dark',
  onSelectForReport,
  onTrackTicket,
}: CampusMapProps) {
  const [mapMode, setMapMode] = useState<'2d' | '3d'>('2d');
  const [search, setSearch] = useState('');
  const [instFilter, setInstFilter] = useState<Institution | 'All' | 'Shared'>('All');
  const [facilityFilter, setFacilityFilter] = useState<FacilityType | 'All'>('All');
  const [showIssues, setShowIssues] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [mapCenter, setMapCenter] = useState<[number, number]>(CAMPUS_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(17);

  // Navigation between two campus nodes
  const [navFromId, setNavFromId] = useState<string>('shared-gate');
  const [navToId, setNavToId] = useState<string>('nmiet-hub');

  const openTickets = useMemo(() => tickets.filter((t) => t.status !== 'Resolved'), [tickets]);

  const filteredLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((loc) => {
      if (instFilter !== 'All' && loc.institution !== instFilter) return false;
      if (facilityFilter !== 'All' && loc.facilityType !== facilityFilter) return false;
      if (q && !`${loc.name} ${loc.buildingCode} ${loc.facilityType}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [locations, search, instFilter, facilityFilter]);

  const navFrom = useMemo(() => locations.find((l) => l.id === navFromId), [locations, navFromId]);
  const navTo = useMemo(() => locations.find((l) => l.id === navToId), [locations, navToId]);

  const routeDistance = useMemo(() => {
    if (!navFrom || !navTo || navFrom.id === navTo.id) return null;
    const meters = haversineMeters([navFrom.lat, navFrom.lng], [navTo.lat, navTo.lng]);
    const walkMins = Math.max(1, Math.round(meters / 75));
    return { meters, walkMins };
  }, [navFrom, navTo]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#00E5FF]">
            Vishnupuri, Talegaon Dabhade • 410507
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Interactive Smart Campus Map
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore NMIET &amp; NCER facilities, inspect live reported issues, or navigate between campus blocks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Map view mode"
            className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1 dark:border-white/10 dark:bg-[#0D1322]/90"
          >
            <button
              type="button"
              onClick={() => setMapMode('2d')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mapMode === '2d'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              2D Standard
            </button>
            <button
              type="button"
              onClick={() => setMapMode('3d')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mapMode === '3d'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              3D Perspective
            </button>
          </div>

          {pickerMode && (
            <div className="rounded-xl border border-[#00E5FF] bg-[#00E5FF]/15 px-4 py-2 text-xs font-bold text-cyan-900 dark:text-[#00E5FF]">
              Location Picker Active — Click any marker or sidebar card to attach it to your report
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Left Navigation & Filter Sidebar */}
        <aside className="space-y-4">
          {/* Search & Filters */}
          <div className="glass-card space-y-3 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search NMIET, NCER, library..."
                className="input-cyber pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['All', 'NMIET', 'NCER', 'Shared'] as const).map((inst) => (
                <button
                  key={inst}
                  type="button"
                  onClick={() => setInstFilter(inst)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    instFilter === inst
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] text-[#070B18]'
                      : 'border border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {inst}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="facility-filter" className="sr-only">
                Filter by facility type
              </label>
              <select
                id="facility-filter"
                value={facilityFilter}
                onChange={(e) => setFacilityFilter(e.target.value as FacilityType | 'All')}
                className="input-cyber text-xs"
              >
                <option value="All">All Facility Types</option>
                {FACILITY_TYPES.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showIssues}
                  onChange={(e) => setShowIssues(e.target.checked)}
                  className="accent-[#00E5FF]"
                />
                <Layers className="h-3.5 w-3.5 text-red-400" />
                Issue Pins
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showHeatmap}
                  onChange={(e) => setShowHeatmap(e.target.checked)}
                  className="accent-[#8B5CF6]"
                />
                Issue Heatmap
              </label>
            </div>
          </div>

          {/* Campus Route Navigator */}
          <div className="glass-card space-y-3 p-4">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Navigation className="h-4 w-4 text-[#00E5FF]" />
              Campus Navigator
            </h2>
            <div className="space-y-2">
              <select
                aria-label="Navigate from"
                value={navFromId}
                onChange={(e) => setNavFromId(e.target.value)}
                className="input-cyber text-xs"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    From: {l.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Navigate to"
                value={navToId}
                onChange={(e) => setNavToId(e.target.value)}
                className="input-cyber text-xs"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    To: {l.name}
                  </option>
                ))}
              </select>
            </div>
            {routeDistance && (
              <div className="flex items-center justify-between rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3 py-2 text-xs">
                <span className="font-semibold text-cyan-900 dark:text-[#00E5FF]">
                  ~{routeDistance.meters} m direct
                </span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  ~{routeDistance.walkMins} min walk
                </span>
              </div>
            )}
          </div>

          {/* Location Directory List */}
          <div className="glass-card max-h-[340px] space-y-2 overflow-y-auto p-3">
            {filteredLocations.map((loc) => {
              const issueCount = openTickets.filter((t) => t.locationId === loc.id).length;
              return (
                <div
                  key={loc.id}
                  className="rounded-xl border border-slate-200/70 bg-white/50 p-3 transition-all hover:border-[#00E5FF]/50 dark:border-slate-800 dark:bg-[#070B18]/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMapCenter([loc.lat, loc.lng]);
                        setMapZoom(18);
                      }}
                      className="text-left"
                    >
                      <p className="text-xs font-bold text-slate-900 hover:text-[#00E5FF] dark:text-white">
                        {loc.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <InstitutionBadge institution={loc.institution} />
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: FACILITY_COLORS[loc.facilityType] }}
                        />
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{loc.facilityType}</span>
                      </div>
                    </button>
                    {issueCount > 0 && (
                      <span className="rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-red-400">
                        {issueCount} open
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-[10px] text-slate-400">
                      {loc.verified ? (
                        <>
                          <ShieldCheck className="h-3 w-3 text-emerald-400" /> Verified
                        </>
                      ) : (
                        <>
                          <Compass className="h-3 w-3 text-amber-400" /> Admin-configurable
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectForReport(loc)}
                      className="text-[11px] font-semibold text-cyan-600 hover:underline dark:text-[#00E5FF]"
                    >
                      Report Issue Here
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main 2D Leaflet / 3D MapLibre Canvas */}
        <div className="glass-card relative overflow-hidden p-2">
          {mapMode === '3d' ? (
            <CampusMap3D
              locations={filteredLocations}
              openTickets={openTickets}
              showIssues={showIssues}
              theme={theme}
              focusCenter={mapCenter}
              focusZoom={mapZoom}
              navFrom={navFrom}
              navTo={navTo}
              onSelectForReport={onSelectForReport}
              onSwitchTo2D={() => setMapMode('2d')}
            />
          ) : (
            <div className="relative h-[580px] w-full overflow-hidden rounded-xl">
            <MapContainer center={CAMPUS_CENTER} zoom={17} className="h-full w-full" scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url={
                  theme === 'dark'
                    ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
                    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
                }
              />
              <MapFlyTo center={mapCenter} zoom={mapZoom} />

              {/* Navigation Polyline */}
              {navFrom && navTo && navFrom.id !== navTo.id && (
                <Polyline
                  positions={[
                    [navFrom.lat, navFrom.lng],
                    [navTo.lat, navTo.lng],
                  ]}
                  pathOptions={{ color: '#00E5FF', weight: 4, dashArray: '8 6', opacity: 0.9 }}
                />
              )}

              {/* Smart Issue Heatmap Circles */}
              {showHeatmap &&
                openTickets
                  .filter((t) => t.coordinates)
                  .map((t) => (
                    <CircleMarker
                      key={`heat-${t.id}`}
                      center={[t.coordinates!.lat, t.coordinates!.lng]}
                      radius={t.priorityLevel === 'Critical' ? 28 : 18}
                      pathOptions={{
                        color: t.priorityLevel === 'Critical' ? '#ef4444' : '#f59e0b',
                        fillColor: t.priorityLevel === 'Critical' ? '#ef4444' : '#f59e0b',
                        fillOpacity: 0.22,
                        weight: 1,
                      }}
                    />
                  ))}

              {/* Campus Facility Markers */}
              {filteredLocations.map((loc) => {
                const locTickets = openTickets.filter((t) => t.locationId === loc.id);
                const icon = createFacilityIcon(
                  FACILITY_COLORS[loc.facilityType],
                  loc.facilityType === 'Campus Hub',
                  showIssues ? locTickets.length : 0,
                );
                return (
                  <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={icon}>
                    <Popup>
                      <div className="min-w-[220px] space-y-2 p-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase text-[#00E5FF]">
                            {loc.buildingCode} • {loc.institution}
                          </span>
                          {loc.verified ? (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" /> Verified
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-400">Configurable</span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold">{loc.name}</h3>
                        <p className="text-[11px] opacity-80">{loc.floorInfo}</p>
                        <p className="text-[11px] opacity-75">{loc.description}</p>

                        {showIssues && locTickets.length > 0 && (
                          <div className="space-y-1 border-t border-slate-600/40 pt-2">
                            <p className="flex items-center gap-1 text-[11px] font-bold text-red-400">
                              <AlertTriangle className="h-3 w-3" /> {locTickets.length} Open Issue(s)
                            </p>
                            {locTickets.slice(0, 2).map((t) => (
                              <div key={t.id} className="flex items-center justify-between gap-2 text-[10px]">
                                <button
                                  type="button"
                                  onClick={() => onTrackTicket(t.id)}
                                  className="font-mono text-[#00E5FF] underline"
                                >
                                  {t.id}
                                </button>
                                <PriorityBadge level={t.priorityLevel} score={t.priority} />
                              </div>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectForReport(loc)}
                          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] px-3 py-1.5 text-xs font-bold text-[#070B18]"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          Report Issue at this Location
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* Floating Recenter Button */}
            <button
              type="button"
              onClick={() => {
                setMapCenter(CAMPUS_CENTER);
                setMapZoom(17);
              }}
              className="absolute bottom-4 right-4 z-[400] flex items-center gap-1.5 rounded-xl border border-[#00E5FF]/40 bg-[#070B18]/90 px-3 py-2 text-xs font-semibold text-[#00E5FF] shadow-lg backdrop-blur hover:bg-[#101B35]"
            >
              <Target className="h-4 w-4" />
              Center Campus
            </button>
          </div>
          )}

          {/* Legend */}
          <div className="mt-2 flex flex-wrap items-center gap-3 px-2 py-1 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Legend:</span>
            {FACILITY_TYPES.map((ft) => (
              <span key={ft} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: FACILITY_COLORS[ft] }} />
                {ft}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
