import type {
  AppNotification,
  CampusAnnouncement,
  IssueReportInput,
  StatusHistoryEntry,
  Ticket,
  TicketStatus,
} from '../types';
import { DEFAULT_CAMPUS_LOCATIONS } from './campusData';
import { calculatePriority } from './priority';
import { generateTicketId } from './ticketId';

interface DemoSeed extends IssueReportInput {
  status: TicketStatus;
  hoursAgo: number;
  resolvedHoursAgo?: number;
  resolutionNotes?: string;
}

// Demo seed locations are kept in sync with the current campus directory.
const loc = (id: string) =>
  DEFAULT_CAMPUS_LOCATIONS.find((l) => l.id === id) ?? DEFAULT_CAMPUS_LOCATIONS[0];

const DEMO_SEEDS: DemoSeed[] = [
  {
    institution: 'NMIET',
    category: 'Electrical',
    locationId: 'nmiet-wing-a',
    building: 'NMIET Computer & Electronics Labs',
    roomNumber: 'IoT Lab 202',
    description:
      'Main distribution board near Lab 202 workbench is sparking intermittently when high-load oscilloscopes are powered on. Burnt insulation smell detected.',
    severity: 'Critical',
    urgency: 'Immediate',
    affectedPeople: 42,
    safetyRisk: true,
    reporterName: 'Rohan Deshmukh',
    status: 'In Progress',
    hoursAgo: 4,
    coordinates: { lat: loc('nmiet-wing-a')!.lat, lng: loc('nmiet-wing-a')!.lng },
    resolutionNotes: 'Electrical team isolated circuit B and inspecting MCB panel.',
  },
  {
    institution: 'NCER',
    category: 'Wi-Fi',
    locationId: 'ncer-wing-b',
    building: 'NCER Academic & Research Block',
    roomNumber: 'Seminar Hall 1',
    description:
      'Campus Wi-Fi access point drops packets every 5 minutes during project presentations and online assessments.',
    severity: 'Major',
    urgency: 'High',
    affectedPeople: 85,
    safetyRisk: false,
    reporterName: 'Sneha Joshi',
    status: 'Received',
    hoursAgo: 9,
    coordinates: { lat: loc('ncer-wing-b')!.lat, lng: loc('ncer-wing-b')!.lng },
  },
  {
    institution: 'NMIET',
    category: 'Plumbing',
    locationId: 'nmiet-wing-a',
    building: 'NMIET Academic Wing A',
    roomNumber: '2nd Floor Corridor & Washroom',
    description:
      'Overhead water pipe joint is leaking steadily onto the 2nd floor hallway tiles creating a slip hazard near Classroom A-204.',
    severity: 'Major',
    urgency: 'High',
    affectedPeople: 55,
    safetyRisk: true,
    reporterName: 'Priya Patil',
    status: 'In Progress',
    hoursAgo: 14,
    coordinates: { lat: loc('nmiet-wing-a')!.lat, lng: loc('nmiet-wing-a')!.lng },
    resolutionNotes: 'Shutoff valve closed; plumber replacing corroded PVC elbow.',
  },
  {
    institution: 'NCER',
    category: 'Laboratory',
    locationId: 'ncer-workshop',
    building: 'NCER Innovation & Mechanical Labs',
    roomNumber: 'CAD/CAM Lab 1',
    description:
      'Three workstation UPS units fail to hold charge during generator switchover, causing unsaved CAD designs to be lost.',
    severity: 'Moderate',
    urgency: 'Normal',
    affectedPeople: 28,
    safetyRisk: false,
    reporterName: 'Omkar Shinde',
    status: 'Received',
    hoursAgo: 19,
    coordinates: { lat: loc('ncer-workshop')!.lat, lng: loc('ncer-workshop')!.lng },
  },
  {
    institution: 'NMIET',
    category: 'Classroom',
    locationId: 'nmiet-wing-c-library',
    building: 'Central Knowledge Library',
    roomNumber: 'Reading Hall A',
    description:
      'Two ceiling fans and the smart projector HDMI port at the front podium are non-responsive.',
    severity: 'Moderate',
    urgency: 'Normal',
    affectedPeople: 60,
    safetyRisk: false,
    reporterName: 'Tanvi Kulkarni',
    status: 'Received',
    hoursAgo: 26,
    coordinates: { lat: loc('nmiet-wing-c-library')!.lat, lng: loc('nmiet-wing-c-library')!.lng },
  },
  {
    institution: 'NCER',
    category: 'Canteen',
    locationId: 'campus-canteen',
    building: 'Campus Food Court & Canteen',
    roomNumber: 'Handwash & Water Cooler Bay',
    description:
      'Drinking water dispenser tap is loose and draining slowly, causing water pooling near the counter queue.',
    severity: 'Moderate',
    urgency: 'High',
    affectedPeople: 120,
    safetyRisk: false,
    reporterName: 'Siddharth More',
    status: 'Resolved',
    hoursAgo: 48,
    resolvedHoursAgo: 40,
    coordinates: { lat: loc('campus-canteen')!.lat, lng: loc('campus-canteen')!.lng },
    resolutionNotes: 'Replaced brass tap assembly and cleared drain trap.',
  },
  {
    institution: 'NMIET',
    category: 'Hostel',
    locationId: 'boys-hostel',
    building: 'Nutan Campus Hostel Block',
    roomNumber: 'Wing B - Room 312',
    description:
      'Solar water heater supply has been lukewarm since yesterday morning; students unable to get hot water.',
    severity: 'Minor',
    urgency: 'Normal',
    affectedPeople: 18,
    safetyRisk: false,
    reporterName: 'Kunal Pawar',
    status: 'Resolved',
    hoursAgo: 72,
    resolvedHoursAgo: 62,
    coordinates: { lat: loc('boys-hostel')!.lat, lng: loc('boys-hostel')!.lng },
    resolutionNotes: 'Reset thermostat relay on rooftop solar manifold.',
  },
  {
    institution: 'NCER',
    category: 'Parking',
    locationId: 'main-campus-gate',
    building: 'Student & Faculty Parking Zone',
    roomNumber: 'Two-Wheeler Bay East',
    description:
      'Two LED floodlights near the east bike shed are out, leaving the exit path very dark after 6:30 PM.',
    severity: 'Major',
    urgency: 'High',
    affectedPeople: 90,
    safetyRisk: true,
    reporterName: 'Aditi Gokhale',
    status: 'Received',
    hoursAgo: 6,
    coordinates: { lat: loc('main-campus-gate')!.lat, lng: loc('main-campus-gate')!.lng },
  },
  {
    institution: 'NMIET',
    category: 'Electrical',
    locationId: 'nmiet-wing-a',
    building: 'NMIET Computer & Electronics Labs',
    roomNumber: 'IoT Lab 202',
    description:
      'Follow-up from afternoon batch: power socket row 3 tripped again when soldering stations were plugged in.',
    severity: 'Major',
    urgency: 'High',
    affectedPeople: 24,
    safetyRisk: true,
    reporterName: 'Neha Bhosale',
    status: 'Received',
    hoursAgo: 1,
    coordinates: { lat: loc('nmiet-wing-a')!.lat, lng: loc('nmiet-wing-a')!.lng },
  },
];

export function buildDemoTickets(): Ticket[] {
  const tickets: Ticket[] = [];
  for (const seed of DEMO_SEEDS) {
    const { status, hoursAgo, resolvedHoursAgo, resolutionNotes, ...report } = seed;
    const priority = calculatePriority(report, tickets);
    const createdAt = new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
    const resolvedAt = resolvedHoursAgo
      ? new Date(Date.now() - resolvedHoursAgo * 3_600_000).toISOString()
      : undefined;
    const updatedAt = resolvedAt ?? (status === 'In Progress' ? new Date(Date.now() - (hoursAgo / 2) * 3_600_000).toISOString() : createdAt);

    const statusHistory: StatusHistoryEntry[] = [
      { status: 'Received', timestamp: createdAt, note: 'Ticket logged & scored by Priority Engine' },
    ];
    if (status === 'In Progress' || status === 'Resolved') {
      statusHistory.push({
        status: 'In Progress',
        timestamp: new Date(Date.now() - (hoursAgo * 0.6) * 3_600_000).toISOString(),
        note: `Assigned to ${priority.department}`,
        updatedBy: 'Campus Command Center',
      });
    }
    if (status === 'Resolved' && resolvedAt) {
      statusHistory.push({
        status: 'Resolved',
        timestamp: resolvedAt,
        note: resolutionNotes ?? 'Issue resolved and verified.',
        updatedBy: 'Campus Command Center',
      });
    }

    tickets.push({
      ...report,
      id: generateTicketId(report.institution, tickets),
      createdAt,
      updatedAt,
      resolvedAt,
      status,
      priority: priority.score,
      priorityLevel: priority.level,
      priorityFactors: priority.factors,
      department: priority.department,
      priorityExplanation: priority.explanation,
      resolutionNotes,
      statusHistory,
      isDemo: true,
    });
  }
  return tickets;
}

export const DEFAULT_ANNOUNCEMENTS: CampusAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Scheduled LT Panel Maintenance — NMIET Lab Wing',
    message:
      'Power backup testing in NMIET Computer & Electronics Labs this Saturday from 08:00 to 10:30 IST. Save lab work before leaving.',
    institution: 'NMIET',
    severity: 'warning',
    createdAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
  },
  {
    id: 'ann-2',
    title: 'NCER High-Speed Wi-Fi 6 Upgrade Active',
    message:
      'New access points have been commissioned in NCER Academic Block Floor 2. Report any dead zones via CampusPulse.',
    institution: 'NCER',
    severity: 'info',
    createdAt: new Date(Date.now() - 18 * 3_600_000).toISOString(),
  },
  {
    id: 'ann-3',
    title: 'Shared Central Library Extended Exam Hours',
    message:
      'Reading Halls A & B at Vishnupuri Campus will remain open until 22:00 IST for both NMIET and NCER students.',
    institution: 'All',
    severity: 'info',
    createdAt: new Date(Date.now() - 36 * 3_600_000).toISOString(),
  },
];

export const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Critical Priority Alert',
    message: 'NMIET IoT Lab 202 electrical issue scored 90+/100 and was escalated to Electrical Engineering Cell.',
    timestamp: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    read: false,
    type: 'priority',
  },
  {
    id: 'notif-2',
    title: 'Campus Map Ready',
    message: 'Interactive Leaflet map loaded for NMIET & NCER, Vishnupuri, Talegaon Dabhade.',
    timestamp: new Date(Date.now() - 5 * 3_600_000).toISOString(),
    read: false,
    type: 'system',
  },
];
