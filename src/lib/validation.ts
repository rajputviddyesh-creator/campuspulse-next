import { INSTITUTIONS, ISSUE_CATEGORIES, SEVERITIES, URGENCIES } from '../types';
import type { Institution, IssueCategory, IssueReportInput, Severity, Urgency } from '../types';

export const MAX_DESCRIPTION_LENGTH = 800;
export const MAX_NAME_LENGTH = 60;
export const MAX_LOCATION_LENGTH = 100;

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof IssueReportInput, string>>;
}

export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asStrictInt(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : Number.NaN;
  }
  const str = asTrimmedString(value);
  if (!/^-?\d+$/.test(str)) return Number.NaN;
  return Number.parseInt(str, 10);
}

export type IssueReportRaw = Record<string, unknown>;

export function validateIssueReport(raw: IssueReportRaw): ValidationResult {
  const errors: Partial<Record<keyof IssueReportInput, string>> = {};

  const institution = asTrimmedString(raw.institution) as Institution;
  if (!INSTITUTIONS.includes(institution)) {
    errors.institution = 'Please select NMIET or NCER.';
  }

  const category = asTrimmedString(raw.category) as IssueCategory;
  if (!ISSUE_CATEGORIES.includes(category)) {
    errors.category = 'Please choose an issue category.';
  }

  const building = sanitizeText(asTrimmedString(raw.building));
  if (building.length < 2) {
    errors.building = 'Please select or enter a campus building/area.';
  } else if (building.length > MAX_LOCATION_LENGTH) {
    errors.building = `Building name must be at most ${MAX_LOCATION_LENGTH} characters.`;
  }

  const roomNumber = sanitizeText(asTrimmedString(raw.roomNumber));
  if (roomNumber.length < 1) {
    errors.roomNumber = 'Room, floor, or spot detail is required.';
  } else if (roomNumber.length > MAX_LOCATION_LENGTH) {
    errors.roomNumber = `Room detail must be at most ${MAX_LOCATION_LENGTH} characters.`;
  }

  const description = sanitizeText(asTrimmedString(raw.description));
  if (description.length < 10) {
    errors.description = 'Please describe the issue in at least 10 characters.';
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`;
  }

  const severity = asTrimmedString(raw.severity) as Severity;
  if (!SEVERITIES.includes(severity)) {
    errors.severity = 'Please select a severity level.';
  }

  const urgency = asTrimmedString(raw.urgency) as Urgency;
  if (!URGENCIES.includes(urgency)) {
    errors.urgency = 'Please select an urgency level.';
  }

  const affectedPeople = asStrictInt(raw.affectedPeople);
  if (!Number.isFinite(affectedPeople) || affectedPeople < 1) {
    errors.affectedPeople = 'Enter a whole number of at least 1 person affected.';
  } else if (affectedPeople > 5000) {
    errors.affectedPeople = 'Affected people cannot exceed 5000.';
  }

  const reporterName = sanitizeText(asTrimmedString(raw.reporterName));
  if (reporterName.length < 2) {
    errors.reporterName = 'Please enter your name (at least 2 characters).';
  } else if (reporterName.length > MAX_NAME_LENGTH) {
    errors.reporterName = `Name must be at most ${MAX_NAME_LENGTH} characters.`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeReport(raw: IssueReportRaw): IssueReportInput {
  const photos = Array.isArray(raw.photos)
    ? raw.photos.filter((p): p is string => typeof p === 'string' && p.startsWith('data:image/')).slice(0, 3)
    : undefined;

  const coords =
    raw.coordinates &&
    typeof raw.coordinates === 'object' &&
    typeof (raw.coordinates as { lat?: unknown }).lat === 'number' &&
    typeof (raw.coordinates as { lng?: unknown }).lng === 'number'
      ? {
          lat: (raw.coordinates as { lat: number }).lat,
          lng: (raw.coordinates as { lng: number }).lng,
        }
      : undefined;

  return {
    institution: asTrimmedString(raw.institution) as Institution,
    category: asTrimmedString(raw.category) as IssueCategory,
    locationId: typeof raw.locationId === 'string' ? raw.locationId : undefined,
    building: sanitizeText(asTrimmedString(raw.building)),
    roomNumber: sanitizeText(asTrimmedString(raw.roomNumber)),
    description: sanitizeText(asTrimmedString(raw.description)).slice(0, MAX_DESCRIPTION_LENGTH),
    severity: asTrimmedString(raw.severity) as Severity,
    urgency: asTrimmedString(raw.urgency) as Urgency,
    affectedPeople: Math.min(Math.max(asStrictInt(raw.affectedPeople) || 1, 1), 5000),
    safetyRisk: raw.safetyRisk === true,
    reporterName: sanitizeText(asTrimmedString(raw.reporterName)).slice(0, MAX_NAME_LENGTH),
    photos,
    coordinates: coords,
  };
}

export function sanitizeSearchTerm(value: string): string {
  return sanitizeText(value).slice(0, MAX_LOCATION_LENGTH);
}
