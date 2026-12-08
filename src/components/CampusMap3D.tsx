import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import { Compass, Layers, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { CampusLocation, Ticket } from '../types';
import { CAMPUS_CENTER, FACILITY_COLORS } from '../lib/campusData';

interface CampusMap3DProps {
  locations: CampusLocation[];
  openTickets: Ticket[];
  showIssues: boolean;
  theme: 'dark' | 'light';
  focusCenter: [number, number];
  focusZoom: number;
  navFrom?: CampusLocation;
  navTo?: CampusLocation;
  onSelectForReport: (location: CampusLocation) => void;
  onSelectLocation?: (location: CampusLocation) => void;
  selectedLocationId?: string;
  currentPosition?: [number, number] | null;
  onSwitchTo2D: () => void;
}

const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

function buildOsmFallbackStyle(theme: 'dark' | 'light'): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
      },
    },
    layers: [
      {
        id: 'osm-tiles',
        type: 'raster',
        source: 'osm',
        paint:
          theme === 'dark'
            ? {
                'raster-brightness-max': 0.55,
                'raster-contrast': 0.2,
                'raster-saturation': -0.35,
              }
            : {},
      },
    ],
  };
}

export function CampusMap3D({
  locations,
  openTickets,
  showIssues,
  theme,
  focusCenter,
  focusZoom,
  navFrom,
  navTo,
  onSelectForReport,
  onSelectLocation,
  selectedLocationId,
  currentPosition,
  onSwitchTo2D,
}: CampusMap3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [sourceMode, setSourceMode] = useState<'loading' | 'vector3d' | 'osm-fallback' | 'webgl-error'>('loading');
  const [pitch, setPitch] = useState(60);
  const [bearing, setBearing] = useState(-18);

  // Initialize MapLibre 3D instance
  useEffect(() => {
    if (!containerRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: OPENFREEMAP_STYLE,
        center: [CAMPUS_CENTER[1], CAMPUS_CENTER[0]],
        zoom: 18,
        pitch: 60,
        bearing: -18,
        attributionControl: false,
      });
    } catch {
      setSourceMode('webgl-error');
      return;
    }

    mapRef.current = map;
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    let switchedToFallback = false;
    const activateFallback = () => {
      if (switchedToFallback) return;
      switchedToFallback = true;
      setSourceMode('osm-fallback');
      map.setStyle(buildOsmFallbackStyle(theme));
    };

    const styleTimeout = window.setTimeout(() => {
      if (!map.isStyleLoaded()) {
        activateFallback();
      }
    }, 6000);

    map.on('error', (e: maplibregl.ErrorEvent) => {
      // If OpenFreeMap style or vector tiles fail to load, fall back cleanly to free OSM 3D perspective
      if (!switchedToFallback && e.error) {
        activateFallback();
      }
    });

    map.on('style.load', () => {
      window.clearTimeout(styleTimeout);
      if (!switchedToFallback) {
        setSourceMode('vector3d');
        // Add or enhance 3D building extrusion layer if vector source exists
        const style = map.getStyle();
        const hasOpenMapTiles = style?.sources && 'openmaptiles' in style.sources;
        if (hasOpenMapTiles && !map.getLayer('campuspulse-3d-buildings')) {
          try {
            map.addLayer({
              id: 'campuspulse-3d-buildings',
              source: 'openmaptiles',
              'source-layer': 'building',
              type: 'fill-extrusion',
              minzoom: 14,
              paint: {
                'fill-extrusion-color': theme === 'dark' ? '#1e293b' : '#cbd5e1',
                'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
                'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
                'fill-extrusion-opacity': 0.85,
              },
            });
          } catch {
            // Ignore if layer already defined by style
          }
        }
      }

      // Add walking route GeoJSON source & layer
      if (!map.getSource('campus-route')) {
        map.addSource('campus-route', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'campus-route-line',
          type: 'line',
          source: 'campus-route',
          paint: {
            'line-color': '#22d3ee',
            'line-width': 4,
            'line-dasharray': [2, 1.5],
          },
        });
      }
    });

    return () => {
      window.clearTimeout(styleTimeout);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [theme]);

  // Smooth camera flyTo when focusCenter or focusZoom changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [focusCenter[1], focusCenter[0]],
      zoom: focusZoom,
      pitch,
      bearing,
      duration: 900,
    });
  }, [focusCenter, focusZoom, pitch, bearing]);

  // Sync markers for NMIET, NCER, and Shared facilities
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    locations.forEach((loc) => {
      const color = FACILITY_COLORS[loc.facilityType];
      const isHub = loc.facilityType === 'Campus Hub';
      const issueCount = showIssues ? openTickets.filter((t) => t.locationId === loc.id).length : 0;

      const el = document.createElement('div');
      el.className = 'cursor-pointer';
      const selected = selectedLocationId === loc.id;
      const size = selected ? 40 : isHub ? 34 : 26;
      el.innerHTML = `
        <div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${color}25;border:2px solid ${color};box-shadow:${selected ? `0 0 0 5px ${color}33,0 3px 12px #10182866` : `0 0 14px ${color}88`};display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);">
          <div style="width:${isHub ? 12 : 8}px;height:${isHub ? 12 : 8}px;border-radius:9999px;background:${color};"></div>
          ${
            issueCount > 0
              ? `<span style="position:absolute;top:-6px;right:-6px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;border-radius:9999px;min-width:16px;height:16px;display:flex;align-items:center;justify-content:center;padding:0 3px;border:1.5px solid #060913;">${issueCount}</span>`
              : ''
          }
        </div>
      `;

      el.addEventListener('click', () => onSelectLocation?.(loc));

      const popupNode = document.createElement('div');
      popupNode.className = 'min-w-[210px] space-y-2 p-1 text-xs';
      popupNode.innerHTML = `
        <div style="font-family:monospace;font-size:10px;font-weight:700;color:#22d3ee;">${loc.buildingCode} • ${loc.institution}</div>
        <div style="font-weight:700;font-size:13px;">${loc.name}</div>
        <div style="opacity:0.8;font-size:11px;">${loc.floorInfo}</div>
        ${
          issueCount > 0
            ? `<div style="color:#f87171;font-weight:700;font-size:11px;">${issueCount} open issue(s)</div>`
            : ''
        }
      `;
      const reportBtn = document.createElement('button');
      reportBtn.type = 'button';
      reportBtn.textContent = 'Report Issue Here';
      reportBtn.className =
        'mt-2 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white';
      reportBtn.onclick = () => onSelectForReport(loc);
      popupNode.appendChild(reportBtn);

      const popup = new maplibregl.Popup({ offset: 18 }).setDOMContent(popupNode);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([loc.lng, loc.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });

    if (currentPosition) {
      const currentEl = document.createElement('div');
      currentEl.title = 'My current location';
      currentEl.innerHTML = '<div style="width:18px;height:18px;border:3px solid #fff;border-radius:50%;background:#315f9e;box-shadow:0 0 0 6px #315f9e44,0 2px 9px #10182866;"></div>';
      const currentMarker = new maplibregl.Marker({ element: currentEl, anchor: 'center' })
        .setLngLat([currentPosition[1], currentPosition[0]])
        .addTo(map);
      markersRef.current.push(currentMarker);
    }
  }, [locations, openTickets, showIssues, onSelectForReport, onSelectLocation, selectedLocationId, currentPosition]);

  // Update walking route GeoJSON
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateRoute = () => {
      const source = map.getSource('campus-route') as maplibregl.GeoJSONSource | undefined;
      if (!source) return;
      if (navFrom && navTo && navFrom.id !== navTo.id) {
        source.setData({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: [
                  [navFrom.lng, navFrom.lat],
                  [navTo.lng, navTo.lat],
                ],
              },
            },
          ],
        });
      } else {
        source.setData({ type: 'FeatureCollection', features: [] });
      }
    };

    if (map.isStyleLoaded()) {
      updateRoute();
    } else {
      map.once('style.load', updateRoute);
    }
  }, [navFrom, navTo, sourceMode]);

  if (sourceMode === 'webgl-error') {
    return (
      <div className="flex h-full min-h-[500px] w-full flex-col items-center justify-center rounded-lg border border-slate-700/50 bg-[#060913] p-6 text-center">
        <Layers className="h-10 w-10 text-amber-400" />
        <h3 className="mt-3 font-display text-lg font-bold text-white">3D WebGL View Unavailable</h3>
        <p className="mt-1 max-w-md text-xs text-slate-400">
          Your browser or graphics context does not support WebGL 3D rendering. Switch to the standard 2D
          OpenStreetMap view to continue exploring NMIET &amp; NCER.
        </p>
        <button type="button" onClick={onSwitchTo2D} className="btn-cyber mt-4 text-xs">
          Switch to 2D Map
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[500px] w-full overflow-hidden rounded-lg bg-[#060913]">
      <div
        ref={containerRef}
        className={`h-full w-full ${theme === 'dark' && sourceMode === 'vector3d' ? 'brightness-90 contrast-110' : ''}`}
      />

      {/* 3D Source Status Pill */}
      <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-xl border border-white/15 bg-[#060913]/85 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
        <span
          className={`h-2 w-2 rounded-full ${
            sourceMode === 'vector3d'
              ? 'bg-emerald-400'
              : sourceMode === 'osm-fallback'
                ? 'bg-amber-400'
                : 'animate-pulse bg-cyan-400'
          }`}
        />
        {sourceMode === 'vector3d' && '3D buildings where map footprints are available'}
        {sourceMode === 'osm-fallback' && 'Tilted satellite fallback · no building-height data'}
        {sourceMode === 'loading' && 'Loading 3D Campus Scene...'}
      </div>

      {/* Floating 3D Camera Controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5 rounded-xl border border-white/15 bg-[#060913]/85 p-1.5 backdrop-blur-md">
        <button
          type="button"
          title="Zoom In"
          onClick={() => mapRef.current?.zoomIn()}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Zoom Out"
          onClick={() => mapRef.current?.zoomOut()}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Rotate Left"
          onClick={() => setBearing((b) => b - 25)}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Rotate Right"
          onClick={() => setBearing((b) => b + 25)}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Toggle Tilt (30° / 60°)"
          onClick={() => setPitch((p) => (p >= 55 ? 30 : 60))}
          className="rounded-lg px-2 py-1 font-mono text-[10px] font-bold text-cyan-400 hover:bg-white/10"
        >
          {pitch}°
        </button>
        <button
          type="button"
          title="Reset 3D Camera"
          onClick={() => {
            setPitch(60);
            setBearing(-18);
            mapRef.current?.flyTo({
              center: [CAMPUS_CENTER[1], CAMPUS_CENTER[0]],
              zoom: 18,
              pitch: 60,
              bearing: -18,
            });
          }}
          className="rounded-lg p-2 text-indigo-400 hover:bg-white/10"
        >
          <Compass className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
