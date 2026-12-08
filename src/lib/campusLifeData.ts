import type { CampusEvent, LostFoundItem } from '../types';

// Clearly labelled sample events are used until organisers publish verified campus dates.
const atDay = (daysFromNow: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export const DEMO_CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: 'event-demo-1',
    title: 'Build Night: From Idea to Prototype',
    description: 'A hands-on project session covering rapid prototyping, electronics basics and presenting a working demo.',
    category: 'Workshop',
    institution: 'NMIET',
    venue: 'Innovation Lab · A Wing',
    startsAt: atDay(4, 10),
    endsAt: atDay(4, 15),
    organizer: 'Student Project Community',
    isDemo: true,
  },
  {
    id: 'event-demo-2',
    title: 'Inter-Department Sports Meet',
    description: 'A sample campus sports listing for team games and individual events. Confirm the schedule with the sports office.',
    category: 'Sports',
    institution: 'All',
    venue: 'Campus Ground',
    startsAt: atDay(8, 9),
    endsAt: atDay(8, 16),
    organizer: 'Sports Committee',
    isDemo: true,
  },
  {
    id: 'event-demo-3',
    title: 'Design & Innovation Challenge',
    description: 'A sample project challenge where teams present a practical solution to a campus or community problem.',
    category: 'Competition',
    institution: 'All',
    venue: 'Seminar Hall · B Wing',
    startsAt: atDay(13, 11),
    endsAt: atDay(13, 14),
    organizer: 'Innovation Cell',
    isDemo: true,
  },
];

export const DEMO_LOST_FOUND: LostFoundItem[] = [
  {
    id: 'lf-demo-1', kind: 'Found', itemName: 'Black wireless earbud case', category: 'Electronics',
    description: 'Found near the library entrance. The owner can identify the brand and colour.',
    location: 'C Wing · Library entrance', incidentDate: new Date().toISOString().slice(0, 10),
    contact: 'Visit the campus helpdesk', status: 'Open', createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(), isDemo: true,
  },
  {
    id: 'lf-demo-2', kind: 'Lost', itemName: 'Scientific calculator', category: 'Study materials',
    description: 'Black scientific calculator, possibly left in a classroom after the afternoon lecture.',
    location: 'A Wing · Classroom area', incidentDate: new Date().toISOString().slice(0, 10),
    contact: 'Check with the department office', status: 'Open', createdAt: new Date(Date.now() - 5 * 3600_000).toISOString(), isDemo: true,
  },
];
