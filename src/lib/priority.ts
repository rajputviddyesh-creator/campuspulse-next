import type {
  IssueCategory,
  IssueReportInput,
  PriorityFactor,
  PriorityLevel,
  PriorityResult,
  Severity,
  Ticket,
  Urgency,
} from '../types';

const SEVERITY_POINTS: Record<Severity, number> = {
  Minor: 8,
  Moderate: 16,
  Major: 24,
  Critical: 32,
};

const URGENCY_POINTS: Record<Urgency, number> = {
  Low: 0,
  Normal: 4,
  High: 8,
  Immediate: 12,
};

const CATEGORY_POINTS: Record<IssueCategory, number> = {
  Electrical: 8,
  Laboratory: 8,
  Plumbing: 8,
  'Wi-Fi': 6,
  Washroom: 6,
  Classroom: 4,
  Hostel: 4,
  Canteen: 3,
  Parking: 2,
  Furniture: 2,
  Cleaning: 2,
  Other: 2,
};

const SAFETY_RISK_POINTS = 25;
const RECURRENCE_POINTS = 8;
export const MAX_PRIORITY_SCORE = 100;

export const DEPARTMENT_BY_CATEGORY: Record<IssueCategory, string> = {
  Electrical: 'Electrical & Power Engineering Cell',
  Plumbing: 'Plumbing & Water Systems',
  'Wi-Fi': 'IT & Campus Network Operations',
  Classroom: 'Academic Infrastructure & AV Support',
  Laboratory: 'Central Lab Technical Services',
  Furniture: 'Carpentry & Asset Maintenance',
  Cleaning: 'Campus Housekeeping & Hygiene',
  Washroom: 'Sanitation & Plumbing Services',
  Canteen: 'Cafeteria & Food Facility Ops',
  Hostel: 'Hostel Warden & Residential Ops',
  Parking: 'Campus Security & Traffic Control',
  Other: 'General Facilities Command Desk',
};

export function priorityLevelFor(score: number): PriorityLevel {
  if (score >= 75) return 'Critical';
  if (score >= 55) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

export function affectedPeoplePoints(affected: number): number {
  if (affected <= 0) return 0;
  if (affected <= 2) return 3;
  if (affected <= 10) return 7;
  if (affected <= 30) return 11;
  return 15;
}

export function calculatePriority(
  input: Pick<
    IssueReportInput,
    'institution' | 'severity' | 'urgency' | 'safetyRisk' | 'affectedPeople' | 'category' | 'building' | 'roomNumber'
  >,
  existingTickets: Array<Pick<Ticket, 'institution' | 'building' | 'roomNumber' | 'category' | 'id'>> = [],
  currentTicketId?: string,
): PriorityResult {
  const factors: PriorityFactor[] = [];

  const sevPts = SEVERITY_POINTS[input.severity];
  factors.push({
    label: `${input.severity} severity`,
    points: sevPts,
    category: 'severity',
  });

  if (input.safetyRisk) {
    factors.push({
      label: 'Active safety / hazard risk flagged',
      points: SAFETY_RISK_POINTS,
      category: 'safety',
    });
  }

  const impactPts = affectedPeoplePoints(input.affectedPeople);
  if (impactPts > 0) {
    factors.push({
      label: `${input.affectedPeople} ${input.affectedPeople === 1 ? 'person' : 'people'} affected`,
      points: impactPts,
      category: 'impact',
    });
  }

  const catPts = CATEGORY_POINTS[input.category];
  factors.push({
    label: `${input.category} category criticality`,
    points: catPts,
    category: 'category',
  });

  const urgPts = URGENCY_POINTS[input.urgency];
  if (urgPts > 0) {
    factors.push({
      label: `${input.urgency} urgency level`,
      points: urgPts,
      category: 'urgency',
    });
  }

  const isRecurring = existingTickets.some((t) => {
    if (currentTicketId && t.id === currentTicketId) return false;
    return (
      t.institution === input.institution &&
      t.category === input.category &&
      t.building.trim().toLowerCase() === input.building.trim().toLowerCase() &&
      t.roomNumber.trim().toLowerCase() === input.roomNumber.trim().toLowerCase()
    );
  });

  if (isRecurring) {
    factors.push({
      label: 'Recurring issue at this exact campus location',
      points: RECURRENCE_POINTS,
      category: 'recurrence',
    });
  }

  const rawScore = factors.reduce((sum, f) => sum + f.points, 0);
  const score = Math.min(rawScore, MAX_PRIORITY_SCORE);
  const level = priorityLevelFor(score);
  const department = DEPARTMENT_BY_CATEGORY[input.category];

  const breakdown = factors.map((f) => `${f.label} (+${f.points})`).join(', ');
  const explanation = `Rule-based score ${score}/100 (${level}): ${breakdown}. Routed to ${department}.`;

  return {
    score,
    level,
    department,
    factors,
    isRecurring,
    explanation,
  };
}
