import { TICKET_STATUSES } from '../types';
import type {
  AppNotification,
  CampusAnnouncement,
  CampusLocation,
  Ticket,
  TicketStatus,
  UserProfile,
} from '../types';

const KEYS = {
  tickets: 'campuspulse_v2_tickets',
  locations: 'campuspulse_v2_locations',
  announcements: 'campuspulse_v2_announcements',
  notifications: 'campuspulse_v2_notifications',
  theme: 'campuspulse_v2_theme',
  profile: 'campuspulse_v2_profile',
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

function normalizeTicket(t: Ticket): Ticket {
  return {
    ...t,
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
  const parsed = safeRead<unknown>(KEYS.locations, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return defaults;
  return parsed as CampusLocation[];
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
