import { TICKET_STATUSES } from '../types';
import { DEFAULT_CAMPUS_LOCATIONS } from './campusData';
import type {
  AppNotification,
  CampusAnnouncement,
  CampusSuggestion,
  CampusLocation,
  LostFoundItem,
  Ticket,
  TicketStatus,
  UserProfile,
} from '../types';

const KEYS = {
  tickets: 'campuspulse_v2_tickets',
  locations: 'campuspulse_v5_locations',
  announcements: 'campuspulse_v2_announcements',
  notifications: 'campuspulse_v2_notifications',
  theme: 'campuspulse_v2_theme',
  profile: 'campuspulse_v2_profile',
  lostFound: 'campuspulse_v1_lost_found',
  favouriteLocations: 'campuspulse_v1_favourite_locations',
  suggestions: 'campuspulse_v1_suggestions',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadTickets(): Ticket[] {
  const parsed = safeRead<unknown>(KEYS.tickets, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isTicket).map(normalizeTicket);
}

export function saveTickets(tickets: Ticket[]): void {
  safeWrite(KEYS.tickets, tickets);
}

export function clearTickets(): void {
  try {
    localStorage.removeItem(KEYS.tickets);
  } catch {
    // ignore
  }
}

function isTicket(value: unknown): value is Ticket {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return typeof t.id === 'string' && typeof t.category === 'string' && typeof t.institution === 'string';
}

const LEGACY_LOCATION_IDS: Record<string, string> = {
  'nmiet-hub': 'main-campus-gate',
  'shared-hostel': 'boys-hostel',
  'nmiet-workshop': 'nmiet-workshop',
  'nmiet-gym': 'nmiet-gym',
  'nmiet-labs': 'nmiet-wing-a',
  'ncer-academic': 'ncer-wing-b',
  'nmiet-academic': 'nmiet-wing-a',
  'ncer-labs': 'ncer-workshop',
  'shared-library': 'nmiet-wing-c-library',
  'shared-canteen': 'campus-canteen',
  'shared-parking': 'main-campus-gate',
};

function normalizeTicket(t: Ticket): Ticket {
  const migratedLocationId = t.locationId
    ? LEGACY_LOCATION_IDS[t.locationId] ?? t.locationId
    : undefined;
  const migratedLocation = migratedLocationId
    ? DEFAULT_CAMPUS_LOCATIONS.find((location) => location.id === migratedLocationId)
    : undefined;

  return {
    ...t,
    locationId: migratedLocationId,
    // Keep legacy demo issue pins aligned with the new directory coordinates.
    // If a ticket belongs to a custom point, preserve the coordinates it saved.
    coordinates: migratedLocation
      ? { lat: migratedLocation.lat, lng: migratedLocation.lng }
      : t.coordinates,
    status: TICKET_STATUSES.includes(t.status) ? t.status : ('Received' as TicketStatus),
    affectedPeople: Number(t.affectedPeople) || 1,
    safetyRisk: t.safetyRisk === true,
    priority: Number(t.priority) || 0,
    priorityFactors: Array.isArray(t.priorityFactors) ? t.priorityFactors : [],
    statusHistory: Array.isArray(t.statusHistory)
      ? t.statusHistory
      : [{ status: t.status || 'Received', timestamp: t.createdAt || new Date().toISOString() }],
  };
}

export function loadLocations(defaults: CampusLocation[]): CampusLocation[] {
  const current = safeRead<unknown>(KEYS.locations, null);
  if (Array.isArray(current) && current.length > 0) return current as CampusLocation[];

  // Previous map versions stored built-in pins in v2/v3/v4. The v5 campus
  // directory replaces those built-ins, but custom admin-created locations survive.
  const legacyV4 = safeRead<unknown>('campuspulse_v4_locations', null);
  const legacyV3 = safeRead<unknown>('campuspulse_v3_locations', null);
  const legacyV2 = safeRead<unknown>('campuspulse_v2_locations', null);
  const customLocations = [...(Array.isArray(legacyV4) ? legacyV4 : []), ...(Array.isArray(legacyV3) ? legacyV3 : []), ...(Array.isArray(legacyV2) ? legacyV2 : [])]
    .filter((location): location is CampusLocation =>
      typeof location === 'object' && location !== null && (location as CampusLocation).isCustom === true,
    );
  const uniqueCustom = Array.from(new Map(customLocations.map((location) => [location.id, location])).values());
  return [...defaults, ...uniqueCustom];
}


export function saveLocations(locations: CampusLocation[]): void {
  safeWrite(KEYS.locations, locations);
}

export function loadAnnouncements(defaults: CampusAnnouncement[]): CampusAnnouncement[] {
  const parsed = safeRead<unknown>(KEYS.announcements, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return defaults;
  return parsed as CampusAnnouncement[];
}

export function saveAnnouncements(announcements: CampusAnnouncement[]): void {
  safeWrite(KEYS.announcements, announcements);
}

export function loadNotifications(defaults: AppNotification[]): AppNotification[] {
  const parsed = safeRead<unknown>(KEYS.notifications, null);
  if (!Array.isArray(parsed)) return defaults;
  return parsed as AppNotification[];
}

export function saveNotifications(notifications: AppNotification[]): void {
  safeWrite(KEYS.notifications, notifications);
}

export function loadTheme(): 'dark' | 'light' {
  const theme = safeRead<string>(KEYS.theme, 'dark');
  return theme === 'light' ? 'light' : 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  safeWrite(KEYS.theme, theme);
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav Kulkarni',
  role: 'Student',
  institution: 'NMIET',
  department: 'Computer Engineering',
  prnOrId: 'NMIET-2026-CS042',
};

export function loadProfile(): UserProfile {
  return safeRead<UserProfile>(KEYS.profile, DEFAULT_PROFILE);
}

export function saveProfile(profile: UserProfile): void {
  safeWrite(KEYS.profile, profile);
}


export function loadLostFoundItems(defaults: LostFoundItem[]): LostFoundItem[] {
  const parsed = safeRead<unknown>(KEYS.lostFound, null);
  if (!Array.isArray(parsed)) return defaults;
  return parsed.filter((item): item is LostFoundItem =>
    typeof item === 'object' && item !== null &&
    typeof (item as LostFoundItem).id === 'string' &&
    typeof (item as LostFoundItem).itemName === 'string'
  );
}

export function saveLostFoundItems(items: LostFoundItem[]): void {
  safeWrite(KEYS.lostFound, items);
}

export function loadFavouriteLocations(): string[] {
  const parsed = safeRead<unknown>(KEYS.favouriteLocations, []);
  return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
}

export function saveFavouriteLocations(ids: string[]): void {
  safeWrite(KEYS.favouriteLocations, ids);
}


export function loadSuggestions(): CampusSuggestion[] {
  const parsed = safeRead<unknown>(KEYS.suggestions, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is CampusSuggestion =>
    typeof item === 'object' && item !== null &&
    typeof (item as CampusSuggestion).id === 'string' &&
    typeof (item as CampusSuggestion).message === 'string'
  );
}

export function saveSuggestions(items: CampusSuggestion[]): void {
  safeWrite(KEYS.suggestions, items);
}
