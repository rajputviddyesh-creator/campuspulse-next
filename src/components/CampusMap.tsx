import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { MapContainer, Marker, Polyline, Popup, Tooltip, TileLayer, CircleMarker, ZoomControl, ScaleControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  AlertCircle,
  ArrowLeftRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Target,
  X,
} from 'lucide-react';
import type { CampusLocation, FacilityType, Institution, Ticket } from '../types';
import { CAMPUS_CENTER, FACILITY_COLORS } from '../lib/campusData';
import { InstitutionBadge, PriorityBadge } from './Shared';
import { CampusMap3D } from './CampusMap3D';

interface CampusMapProps {
  locations: CampusLocation[];
  tickets: Ticket[];
  pickerMode: boolean;
  theme?: 'dark' | 'light';
  focusLocationId?: string | null;
  favouriteLocationIds: string[];
  onToggleFavourite: (id: string) => void;
  onSelectForReport: (location: CampusLocation) => void;
  onTrackTicket: (ticketId: string) => void;
}

function createFacilityIcon(color: string, selected: boolean, issueCount: number): L.DivIcon {
  const size = selected ? 42 : 30;
  const badge = issueCount > 0
    ? `<span style="position:absolute;right:-6px;top:-6px;display:flex;min-width:17px;height:17px;align-items:center;justify-content:center;padding:0 4px;border:2px solid white;border-radius:99px;background:#c64d4d;color:white;font:700 9px/1 Inter,Arial,sans-serif;">${issueCount}</span>`
    : '';
  return L.divIcon({
    className: 'campuspulse-map-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;border:1.5px solid ${selected ? '#ffffff' : color};border-radius:50%;background:${color};box-shadow:${selected ? `0 0 0 5px ${color}33,0 3px 12px #10182855` : '0 2px 8px #10182855'};"><span style="width:${selected ? 11 : 8}px;height:${selected ? 11 : 8}px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px ${color};"></span>${badge}</div>`,
  });
}

function MapFlyTo({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.75 });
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

const GROUPS = [
  { label: 'Entrances', ids: ['main-campus-gate', 'ncer-entrance', 'nmiet-entrance'] },
  { label: 'Academic blocks', ids: ['nmiet-wing-a', 'ncer-wing-b', 'nmiet-wing-c-library'] },
  { label: 'Sports & workshops', ids: ['nmiet-ground', 'basketball-court', 'nmiet-workshop', 'ncer-workshop', 'nmiet-gym'] },
  { label: 'Hostels & dining', ids: ['boys-hostel', 'girls-hostel', 'new-boys-hostel', 'hostel-mess', 'campus-canteen'] },
  { label: 'Nearby places', ids: ['stationery-shop', 'garden-control-room', 'navin-samarth-school', 'vishnupuri-post-office', 'paisa-fund-school', 'lord-shiva-temple', 'latis-main-park', 'kohinoor-latis', 'latis-swimming-pool'] },
];

export function CampusMap({
  locations,
  tickets,
  pickerMode,
  theme = 'dark',
  focusLocationId,
  favouriteLocationIds,
  onToggleFavourite,
  onSelectForReport,
  onTrackTicket,
}: CampusMapProps) {
  const [mapMode, setMapMode] = useState<'2d' | '3d'>('2d');
  const [baseLayer, setBaseLayer] = useState<'satellite' | 'street'>('satellite');
  const [search, setSearch] = useState('');
  const [instFilter, setInstFilter] = useState<Institution | 'All' | 'Shared'>('All');
  const [facilityFilter, setFacilityFilter] = useState<FacilityType | 'All'>('All');
  const [directoryScope, setDirectoryScope] = useState<'all' | 'saved'>('all');
  const [showIssues, setShowIssues] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>(CAMPUS_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(17);
  const [navFromId, setNavFromId] = useState<string>('main-campus-gate');
  const [navToId, setNavToId] = useState<string>('nmiet-wing-a');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('nmiet-wing-a');
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const openTickets = useMemo(() => tickets.filter((ticket) => ticket.status !== 'Resolved'), [tickets]);
  const filteredLocations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return locations.filter((location) => {
      if (instFilter !== 'All' && location.institution !== instFilter) return false;
      if (facilityFilter !== 'All' && location.facilityType !== facilityFilter) return false;
      if (directoryScope === 'saved' && !favouriteLocationIds.includes(location.id)) return false;
      if (query && !`${location.name} ${location.buildingCode} ${location.facilityType} ${location.floorInfo} ${location.description} ${location.institution}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [locations, search, instFilter, facilityFilter, directoryScope, favouriteLocationIds]);

  const currentDeviceLocation = useMemo<CampusLocation | undefined>(() => currentPosition ? {
    id: '__my-location__', name: 'My current location', institution: 'Shared', facilityType: 'Campus Hub',
    lat: currentPosition[0], lng: currentPosition[1], buildingCode: 'YOU-ARE-HERE',
    floorInfo: 'Current device location', description: 'Your location, used only for this route while the page is open.', verified: true,
  } : undefined, [currentPosition]);
  const navFrom = navFromId === '__my-location__' ? currentDeviceLocation : locations.find((location) => location.id === navFromId);
  const navTo = navToId === '__my-location__' ? currentDeviceLocation : locations.find((location) => location.id === navToId);
  const selectedLocation = useMemo(() => locations.find((location) => location.id === selectedLocationId) ?? navTo, [locations, selectedLocationId, navTo]);
  const selectedIssues = useMemo(() => selectedLocation ? openTickets.filter((ticket) => ticket.locationId === selectedLocation.id) : [], [openTickets, selectedLocation]);
  const routeDistance = useMemo(() => navFrom && navTo && navFrom.id !== navTo.id
    ? haversineMeters([navFrom.lat, navFrom.lng], [navTo.lat, navTo.lng])
    : null, [navFrom, navTo]);

  const navigationGroups = useMemo(() => {
    const knownIds = new Set(GROUPS.flatMap((group) => group.ids));
    const known = GROUPS.map((group) => ({
      label: group.label,
      locations: group.ids.map((id) => locations.find((location) => location.id === id)).filter((location): location is CampusLocation => Boolean(location)),
    })).filter((group) => group.locations.length > 0);
    const custom = locations.filter((location) => !knownIds.has(location.id));
    return custom.length ? [...known, { label: 'Other places', locations: custom }] : known;
  }, [locations]);

  const quickCategories: Array<{ label: string; value: FacilityType | 'All' }> = [
    { label: 'All places', value: 'All' },
    { label: 'Academic', value: 'Academic' },
    { label: 'Library', value: 'Library' },
    { label: 'Food', value: 'Canteen' },
    { label: 'Sports', value: 'Sports' },
    { label: 'Hostels', value: 'Hostel' },
  ];

  const quickDestinationIds = ['nmiet-wing-a', 'ncer-wing-b', 'nmiet-wing-c-library', 'nmiet-ground', 'campus-canteen', 'boys-hostel'];
  const quickDestinations = quickDestinationIds
    .map((id) => locations.find((location) => location.id === id))
    .filter((location): location is CampusLocation => Boolean(location));

  const fitRouteInView = (from: CampusLocation | undefined, to: CampusLocation | undefined) => {
    if (from && to) {
      const distance = haversineMeters([from.lat, from.lng], [to.lat, to.lng]);
      setMapCenter([(from.lat + to.lat) / 2, (from.lng + to.lng) / 2]);
      setMapZoom(distance > 3000 ? 14 : distance > 1500 ? 15 : distance > 800 ? 16 : distance > 350 ? 17 : 18);
      return;
    }
    const location = to ?? from;
    if (location) {
      setMapCenter([location.lat, location.lng]);
      setMapZoom(18);
    }
  };

  const setDestination = (location: CampusLocation) => {
    setSelectedLocationId(location.id);
    setNavToId(location.id);
    setSearch('');
    setDirectoryScope('all');
    setInstFilter('All');
    setFacilityFilter('All');
    fitRouteInView(navFrom, location);
  };

  const focusLocation = (location: CampusLocation) => {
    setSelectedLocationId(location.id);
    setNavToId(location.id);
    setSearch('');
    setDirectoryScope('all');
    setInstFilter('All');
    setFacilityFilter('All');
    fitRouteInView(navFrom, location);
  };

  useEffect(() => {
    if (!focusLocationId) return;
    const location = locations.find((item) => item.id === focusLocationId);
    if (location) focusLocation(location);
    // focusLocation intentionally applies the same search and map state changes as a user selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusLocationId, locations]);

  const googleWalkingUrl = navFrom && navTo
    ? `https://www.google.com/maps/dir/?api=1&origin=${navFrom.lat},${navFrom.lng}&destination=${navTo.lat},${navTo.lng}&travelmode=walking`
    : undefined;

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location access is not supported by this browser.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point: [number, number] = [position.coords.latitude, position.coords.longitude];
        setCurrentPosition(point);
        setNavFromId('__my-location__');
        const destination = navTo ?? selectedLocation;
        if (destination) {
          const distance = haversineMeters(point, [destination.lat, destination.lng]);
          setMapCenter([(point[0] + destination.lat) / 2, (point[1] + destination.lng) / 2]);
          setMapZoom(distance > 10000 ? 11 : distance > 5000 ? 12 : distance > 2000 ? 13 : distance > 1000 ? 14 : distance > 500 ? 15 : 17);
        } else {
          setMapCenter(point);
          setMapZoom(17);
        }
        setLocating(false);
      },
      (error) => {
        setLocationError(error.code === error.PERMISSION_DENIED ? 'Location permission was denied. You can still choose a campus entrance.' : 'Could not get your location. Please try again.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  return (
    <div className="campus-map-page">
      <header className="map-page-heading">
        <div>
          <p className="eyebrow">SAMARTH VIDYA SANKUL <span className="eyebrow-dot" /></p>
          <h1>Campus navigation, made simple.</h1>
          <p>Search the shared NMIET–NCER campus, tap a building to inspect it, then plan a route from an entrance or your current location.</p>
        </div>
        <div className="map-heading-actions">
          <div className="map-view-toggle" role="group" aria-label="Map rendering style">
            <button type="button" onClick={() => setMapMode('2d')} className={mapMode === '2d' ? 'active' : ''}><MapIcon size={14}/> 2D map</button>
            <button type="button" onClick={() => setMapMode('3d')} className={mapMode === '3d' ? 'active' : ''}><Compass size={14}/> 3D view</button>
          </div>
        </div>
      </header>

      {pickerMode && <div className="map-picker-banner"><MapPin size={16}/> Choose a campus location on the map or from the directory to attach it to your issue report.</div>}

      <div className="map-summary-strip">
        <div><MapPin size={16}/><strong>{locations.length}</strong><span>mapped places</span></div>
        <div><AlertCircle size={16}/><strong>{openTickets.length}</strong><span>open reports</span></div>
        <div><Star size={16}/><strong>{favouriteLocationIds.length}</strong><span>saved places</span></div>
        <span className="map-campus-address">Vishnupuri · Talegaon Dabhade · Pune</span>
      </div>

      <div className="campus-map-layout">
        <section className="map-stage-column">
          <div className="map-stage-card">
            <div className="map-stage-toolbar">
              <div className="map-stage-title"><span className="map-stage-live"/><div><strong>Campus explorer</strong><small>{baseLayer === 'satellite' ? 'Satellite imagery' : 'Street map'} · {filteredLocations.length} visible places</small></div></div>
              <div className="map-layer-toggle" role="group" aria-label="Map layer">
                <button type="button" onClick={() => setBaseLayer('satellite')} className={baseLayer === 'satellite' ? 'active' : ''}>Satellite</button>
                <button type="button" onClick={() => setBaseLayer('street')} className={baseLayer === 'street' ? 'active' : ''}>Street</button>
              </div>
            </div>
            {mapMode === '3d' ? (
              <div className="map-canvas map-canvas-3d">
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
                  onSelectLocation={(location) => { setSelectedLocationId(location.id); setNavToId(location.id); }}
                  selectedLocationId={selectedLocation?.id}
                  currentPosition={currentPosition}
                  onSwitchTo2D={() => setMapMode('2d')}
                />
              </div>
            ) : (
              <div className="map-canvas">
                <MapContainer center={CAMPUS_CENTER} zoom={17} className="h-full w-full" scrollWheelZoom zoomControl={false}>
                  {baseLayer === 'satellite' ? (
                    <TileLayer
                      attribution='Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                      maxZoom={19}
                    />
                  ) : (
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                      maxZoom={19}
                    />
                  )}
                  <MapFlyTo center={mapCenter} zoom={mapZoom}/>
                  <ZoomControl position="bottomright"/>
                  <ScaleControl position="bottomleft" imperial={false}/>
                  {currentPosition && <CircleMarker center={currentPosition} radius={9} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#315f9e", fillOpacity: 1 }}><Popup>My current location</Popup></CircleMarker>}

                  {navFrom && navTo && navFrom.id !== navTo.id && (
                    <>
                      <Polyline positions={[[navFrom.lat, navFrom.lng], [navTo.lat, navTo.lng]]} pathOptions={{ color: '#2775c7', weight: 4, dashArray: '8 8', opacity: .95 }}/>
                      <CircleMarker center={[navFrom.lat, navFrom.lng]} radius={7} pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2775c7', fillOpacity: 1 }}><Popup>Route start · {navFrom.name}</Popup></CircleMarker>
                      <CircleMarker center={[navTo.lat, navTo.lng]} radius={7} pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#26836b', fillOpacity: 1 }}><Popup>Destination · {navTo.name}</Popup></CircleMarker>
                    </>
                  )}

                  {showHeatmap && openTickets.filter((ticket) => ticket.coordinates).map((ticket) => (
                    <CircleMarker key={`heat-${ticket.id}`} center={[ticket.coordinates!.lat, ticket.coordinates!.lng]} radius={ticket.priorityLevel === 'Critical' ? 27 : 17} pathOptions={{ color: ticket.priorityLevel === 'Critical' ? '#c64d4d' : '#d69b42', fillColor: ticket.priorityLevel === 'Critical' ? '#c64d4d' : '#d69b42', fillOpacity: .22, weight: 1 }}/>
                  ))}

                  {filteredLocations.map((location) => {
                    const issueCount = openTickets.filter((ticket) => ticket.locationId === location.id).length;
                    const isSelected = selectedLocation?.id === location.id;
                    return (
                      <Marker
                        key={location.id}
                        position={[location.lat, location.lng]}
                        icon={createFacilityIcon(FACILITY_COLORS[location.facilityType], isSelected, showIssues ? issueCount : 0)}
                        eventHandlers={{ click: () => setDestination(location) }}
                      >
                        <Popup>
                          <div className="min-w-[210px] space-y-2 p-1">
                            <div className="flex items-center justify-between gap-2"><span className="font-mono text-[10px] font-bold uppercase tracking-wide text-slate-500">{location.buildingCode} · {location.institution}</span>{location.verified ? <CheckCircle2 size={13} className="text-emerald-600"/> : <Compass size={13} className="text-amber-600"/>}</div>
                            <strong className="block text-sm">{location.name}</strong>
                            <p className="text-xs leading-relaxed text-slate-600">{location.description}</p>
                            <button type="button" onClick={() => focusLocation(location)} className="flex w-full items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-xs font-semibold text-white"><Target size={13}/> View place details</button>
                          </div>
                        </Popup>
                        <Tooltip direction="top" offset={[0, -16]} opacity={0.96}>{location.name}</Tooltip>
                      </Marker>
                    );
                  })}
                </MapContainer>
                <div className="map-canvas-top-left"><span><span className="map-canvas-dot"/> LIVE MAP VIEW</span><small>Drag to explore · Scroll to zoom</small></div>
                <button type="button" className="map-recenter-button" onClick={() => { setMapCenter(CAMPUS_CENTER); setMapZoom(17); }}><LocateFixed size={15}/> Recenter campus</button>
                <div className="map-accuracy-note"><ShieldCheck size={13}/> Some building pins are approximate map anchors</div>
              </div>
            )}
            <div className="map-stage-footer">
              <div className="map-legend-items">
                <span><i style={{backgroundColor: FACILITY_COLORS.Academic}}/> Academic</span>
                <span><i style={{backgroundColor: FACILITY_COLORS.Library}}/> Library</span>
                <span><i style={{backgroundColor: FACILITY_COLORS.Hostel}}/> Hostel</span>
                <span><i style={{backgroundColor: FACILITY_COLORS.Sports}}/> Sports</span>
                <span><i style={{backgroundColor: FACILITY_COLORS.Entrance}}/> Entrance</span>
              </div>
              <span className="map-data-note">Map data © Esri / OpenStreetMap</span>
            </div>
          </div>

          <div className="map-tools-row">
            <label className="map-toggle-control"><input type="checkbox" checked={showIssues} onChange={(event) => setShowIssues(event.target.checked)}/><span className="map-toggle-ui"/><span>Show issue counts</span></label>
            <label className="map-toggle-control"><input type="checkbox" checked={showHeatmap} onChange={(event) => setShowHeatmap(event.target.checked)}/><span className="map-toggle-ui"/><span>Issue heatmap</span></label>
            <span className="map-tools-spacer"/>
            {pickerMode && <span className="map-tools-context">Select a pin to use it in your report</span>}
          </div>
        </section>

        <aside className="map-explorer-sidebar">
          <section className="map-side-panel map-directions-panel">
            <div className="map-panel-heading"><div><span className="map-panel-icon"><Navigation size={16}/></span><div><strong>Plan a route</strong><small>Choose a start and destination</small></div></div><span className="map-panel-step">01</span></div>
            <div className="map-route-fields">
              <label><span>FROM</span><select value={navFromId} onChange={(event) => { const next = event.target.value === '__my-location__' ? currentDeviceLocation : locations.find((location) => location.id === event.target.value); setNavFromId(event.target.value); fitRouteInView(next, navTo); }}>{currentPosition && <option value="__my-location__">My current location</option>}{navigationGroups.map((group) => <optgroup key={group.label} label={group.label}>{group.locations.map((location) => <option value={location.id} key={location.id}>{location.name}</option>)}</optgroup>)}</select></label>
              <button type="button" className="map-swap-button" onClick={() => { setNavFromId(navToId); setNavToId(navFromId); if (navFrom) setSelectedLocationId(navFrom.id); fitRouteInView(navTo, navFrom); }} aria-label="Swap start and destination" title="Swap start and destination"><ArrowLeftRight size={15}/></button>
              <label><span>TO</span><select value={navToId} onChange={(event) => { const next = event.target.value === '__my-location__' ? currentDeviceLocation : locations.find((location) => location.id === event.target.value); setNavToId(event.target.value); setSelectedLocationId(event.target.value); fitRouteInView(navFrom, next); }}>{currentPosition && <option value="__my-location__">My current location</option>}{navigationGroups.map((group) => <optgroup key={group.label} label={group.label}>{group.locations.map((location) => <option value={location.id} key={location.id}>{location.name}</option>)}</optgroup>)}</select></label>
            </div>
            <button type="button" className="map-use-location-button" onClick={useCurrentLocation} disabled={locating}><LocateFixed size={13}/>{locating ? "Finding your location…" : "Use my current location"}</button>
            <div className="map-quick-destinations">
              <span>QUICK DESTINATIONS</span>
              <div>{quickDestinations.map((location) => <button type="button" key={location.id} className={navToId === location.id ? 'active' : ''} onClick={() => setDestination(location)}>{location.id === 'nmiet-wing-a' ? 'Wing A' : location.id === 'ncer-wing-b' ? 'Wing B / NCER' : location.id === 'nmiet-wing-c-library' ? 'Library' : location.id === 'nmiet-ground' ? 'Ground' : location.id === 'campus-canteen' ? 'Canteen' : location.name}</button>)}</div>
            </div>
            {locationError && <p className="map-location-error">{locationError}</p>}
            {routeDistance !== null && navFrom && navTo ? (
              <div className="map-route-result"><div><span>DIRECT DISTANCE</span><strong>{routeDistance >= 1000 ? `${(routeDistance / 1000).toFixed(2)} km` : `${routeDistance} m`}</strong><small>Approx. straight-line distance</small></div><a href={googleWalkingUrl} target="_blank" rel="noreferrer" className="map-route-open">Walking route <ExternalLink size={13}/></a></div>
            ) : <p className="map-route-hint">Choose two different places to compare their distance.</p>}
            <p className="map-route-disclaimer">The line on this map is a direct-distance preview. Google Maps calculates the actual walkable route.</p>
          </section>

          {selectedLocation && (
            <section className="map-side-panel map-place-panel">
              <div className="map-panel-heading"><div><span className="map-panel-icon map-place-icon"><MapPin size={16}/></span><div><strong>Selected place</strong><small>Location details</small></div></div><button type="button" className="map-favourite-button" onClick={() => onToggleFavourite(selectedLocation.id)} aria-label={favouriteLocationIds.includes(selectedLocation.id) ? 'Remove from saved places' : 'Save place'} title={favouriteLocationIds.includes(selectedLocation.id) ? 'Remove saved place' : 'Save place'}>{favouriteLocationIds.includes(selectedLocation.id) ? <BookmarkCheck size={17}/> : <Bookmark size={17}/>}</button></div>
              <h2>{selectedLocation.name}</h2>
              <div className="map-place-tags"><InstitutionBadge institution={selectedLocation.institution}/><span className="map-place-type" style={{'--place-color': FACILITY_COLORS[selectedLocation.facilityType]} as CSSProperties}>{selectedLocation.facilityType}</span></div>
              <p className="map-place-description">{selectedLocation.description}</p>
              <div className="map-place-meta"><span>{selectedLocation.buildingCode}</span><span>{selectedLocation.floorInfo}</span></div>
              <div className={`map-verification ${selectedLocation.verified ? 'verified' : 'approximate'}`}>{selectedLocation.verified ? <CheckCircle2 size={13}/> : <Compass size={13}/>} {selectedLocation.verified ? 'Verified location' : 'Approximate map anchor · confirm on site'}</div>
              {showIssues && selectedIssues.length > 0 && <div className="map-place-issues"><AlertCircle size={14}/><span>{selectedIssues.length} open issue{selectedIssues.length === 1 ? '' : 's'} at this place</span>{selectedIssues.slice(0, 2).map((ticket) => <button type="button" key={ticket.id} onClick={() => onTrackTicket(ticket.id)}>{ticket.id} <PriorityBadge level={ticket.priorityLevel} score={ticket.priority}/></button>)}</div>}
              <div className="map-place-actions map-place-actions-three"><button type="button" className="map-place-primary" onClick={() => setDestination(selectedLocation)}><Navigation size={14}/> Destination</button><button type="button" className="map-place-secondary" onClick={() => { setNavFromId(selectedLocation.id); fitRouteInView(selectedLocation, navTo); }}><Target size={14}/> Start here</button><button type="button" className="map-place-secondary" onClick={() => onSelectForReport(selectedLocation)}><AlertCircle size={14}/> Report issue</button></div>
            </section>
          )}

          <section className="map-side-panel map-directory-panel">
            <div className="map-panel-heading map-directory-heading"><div><span className="map-panel-icon map-directory-icon"><Search size={16}/></span><div><strong>Explore places</strong><small>{filteredLocations.length} of {locations.length} locations</small></div></div><SlidersHorizontal size={16}/></div>
            <div className="map-search-input"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a building or facility..." aria-label="Search campus locations"/>{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={14}/></button>}</div>
            <div className="map-filter-row">{(['All', 'NMIET', 'NCER', 'Shared'] as const).map((filter) => <button type="button" key={filter} className={instFilter === filter ? 'active' : ''} onClick={() => setInstFilter(filter)}>{filter}</button>)}</div>
            <div className="map-category-row">{quickCategories.map((category) => <button type="button" key={category.value} className={facilityFilter === category.value ? 'active' : ''} onClick={() => setFacilityFilter(category.value)}>{category.label}</button>)}</div>
            <div className="map-directory-tabs"><button type="button" className={directoryScope === 'all' ? 'active' : ''} onClick={() => setDirectoryScope('all')}>All places</button><button type="button" className={directoryScope === 'saved' ? 'active' : ''} onClick={() => setDirectoryScope('saved')}><Star size={12}/> Saved ({favouriteLocationIds.length})</button></div>
            <div className="map-directory-list">
              {filteredLocations.map((location) => {
                const active = selectedLocation?.id === location.id;
                const issueCount = openTickets.filter((ticket) => ticket.locationId === location.id).length;
                return <article key={location.id} className={`map-directory-item ${active ? 'active' : ''}`}>
                  <button type="button" className="map-directory-select" onClick={() => focusLocation(location)}><span className="map-directory-marker" style={{backgroundColor: FACILITY_COLORS[location.facilityType]}}/><span className="map-directory-copy"><strong>{location.name}</strong><small>{location.facilityType} · {location.institution}</small></span>{issueCount > 0 && <em>{issueCount}</em>}</button>
                  <button type="button" className="map-directory-save" onClick={() => onToggleFavourite(location.id)} aria-label={favouriteLocationIds.includes(location.id) ? `Unsave ${location.name}` : `Save ${location.name}`}>{favouriteLocationIds.includes(location.id) ? <BookmarkCheck size={14}/> : <Star size={14}/>}</button>
                </article>;
              })}
              {filteredLocations.length === 0 && <div className="map-directory-empty"><Search size={20}/><strong>No places found</strong><span>Try a different search or filter.</span><button type="button" onClick={() => { setSearch(''); setInstFilter('All'); setFacilityFilter('All'); setDirectoryScope('all'); }}>Clear filters</button></div>}
            </div>
          </section>

          <div className="map-side-footnote"><Check size={13}/> Open to everyone · No account required</div>
        </aside>
      </div>
    </div>
  );
}
