export const INSTITUTIONS = ['NMIET', 'NCER'] as const;
export type Institution = (typeof INSTITUTIONS)[number];

export const INSTITUTION_DETAILS: Record<
  Institution,
  {
    code: Institution;
    fullName: string;
    shortTag: string;
    address: string;
    accentColor: string;
    badgeClass: string;
  }
> = {
  NMIET: {
    code: 'NMIET',
    fullName: 'Nutan Maharashtra Institute of Engineering and Technology',
    shortTag: 'NMIET Campus',
    address: 'Vishnupuri, Talegaon Dabhade, Pune, Maharashtra 410507',
    accentColor: '#00E5FF',
    badgeClass: 'border-[#00E5FF]/40 bg-[#00E5FF]/10 text-[#00E5FF]',
  },
  NCER: {
    code: 'NCER',
    fullName: 'Nutan College of Engineering and Research',
    shortTag: 'NCER Campus',
    address: 'Vishnupuri, Talegaon Dabhade, Pune, Maharashtra 410507',
    accentColor: '#8B5CF6',
    badgeClass: 'border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-[#8B5CF6]',
  },
};

export const ISSUE_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Wi-Fi',
  'Classroom',
  'Laboratory',
  'Furniture',
  'Cleaning',
  'Washroom',
  'Canteen',
  'Hostel',
  'Parking',
  'Other',
] as const;

export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const SEVERITIES = ['Minor', 'Moderate', 'Major', 'Critical'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const URGENCIES = ['Low', 'Normal', 'High', 'Immediate'] as const;
export type Urgency = (typeof URGENCIES)[number];

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export const TICKET_STATUSES = ['Received', 'In Progress', 'Resolved'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const FACILITY_TYPES = [
  'Campus Hub',
  'Entrance',
  'Academic',
  'Laboratory',
  'Library',
  'Canteen',
  'Parking',
  'Hostel',
  'Sports',
  'Workshop',
  'Nearby Landmark',
] as const;

export type FacilityType = (typeof FACILITY_TYPES)[number];

export interface CampusLocation {
  id: string;
  name: string;
  institution: Institution | 'Shared';
  facilityType: FacilityType;
  lat: number;
  lng: number;
  buildingCode: string;
  floorInfo: string;
  description: string;
  verified: boolean;
  isCustom?: boolean;
}

export interface IssueReportInput {
  institution: Institution;
  category: IssueCategory;
  locationId?: string;
  building: string;
  roomNumber: string;
  description: string;
  severity: Severity;
  urgency: Urgency;
  affectedPeople: number;
  safetyRisk: boolean;
  reporterName: string;
  photos?: string[];
  coordinates?: { lat: number; lng: number };
}

export interface PriorityFactor {
  label: string;
  points: number;
  category: 'severity' | 'safety' | 'impact' | 'category' | 'urgency' | 'recurrence';
}

export interface PriorityResult {
  score: number;
  level: PriorityLevel;
  department: string;
  factors: PriorityFactor[];
  isRecurring: boolean;
  explanation: string;
}

export interface StatusHistoryEntry {
  status: TicketStatus;
  timestamp: string;
  note?: string;
  updatedBy?: string;
}

export interface Ticket extends IssueReportInput {
  id: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  status: TicketStatus;
  priority: number;
  priorityLevel: PriorityLevel;
  priorityFactors: PriorityFactor[];
  department: string;
  priorityExplanation: string;
  resolutionNotes?: string;
  statusHistory: StatusHistoryEntry[];
  isDemo: boolean;
}

export interface TicketStats {
  total: number;
  pending: number;
  inProgress: number;
  critical: number;
  resolved: number;
  avgResolutionHours: number;
}

export interface CampusAnnouncement {
  id: string;
  title: string;
  message: string;
  institution: Institution | 'All';
  severity: 'info' | 'warning' | 'critical';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  ticketId?: string;
  type: 'ticket' | 'priority' | 'status' | 'system';
}

export interface UserProfile {
  name: string;
  role: 'Student' | 'Faculty' | 'Admin (Demo)';
  institution: Institution;
  department: string;
  prnOrId: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: 'Workshop' | 'Competition' | 'Cultural' | 'Academic' | 'Sports';
  institution: Institution | 'All';
  venue: string;
  startsAt: string;
  endsAt?: string;
  organizer: string;
  isDemo?: boolean;
}

export interface LostFoundItem {
  id: string;
  kind: 'Lost' | 'Found';
  itemName: string;
  description: string;
  category: string;
  location: string;
  incidentDate: string;
  contact: string;
  status: 'Open' | 'Matched' | 'Closed';
  createdAt: string;
  isDemo?: boolean;
}

export interface CampusSuggestion {
  id: string;
  category: 'Facilities' | 'Academics' | 'Food & mess' | 'Events' | 'Safety & accessibility' | 'Other';
  message: string;
  location: string;
  createdAt: string;
  status: 'Received' | 'Reviewed';
}

export type AppView =
  | 'home'
  | 'student'
  | 'map'
  | 'track'
  | 'campus-life'
  | 'notices'
  | 'events'
  | 'lost-found'
  | 'facilities'
  | 'suggestions'
  | 'admin';
